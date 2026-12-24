import { BadRequestException, ConflictException } from '@nestjs/common';
import { Model } from 'mongoose';
import { AppLanguage } from '../i18n/language.decorator.js';
import { toArabicDigits } from './arabic-digits.util.js';

const TEMP_ORDER_OFFSET = 1_000_000;

export interface OrderOperationOptions {
    parentFilter?: Record<string, unknown>;
    confirmOrder?: boolean;
    lang?: AppLanguage | 'ar' | 'en';
    errorPrefix?: string;
}

/**
 * Builds a structured 400 BadRequestException warning when a requested order skips numbers
 * (does not exist and is not the next sequential order).
 */
export function buildOrderGapWarning(
    requestedOrder: number,
    expectedOrder: number,
    lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    errorPrefix?: string,
): BadRequestException {
    const prefix = errorPrefix ? `${errorPrefix}: ` : '';
    const message =
        lang === AppLanguage.AR
            ? `${prefix}تنبيه: الترتيب المدخل (${toArabicDigits(requestedOrder)}) غير متسلسل؛ الترتيب المتوقع هو (${toArabicDigits(expectedOrder)}). أعد الإرسال مع confirmOrder: true للتأكيد أو عدّل الترتيب إلى ${toArabicDigits(expectedOrder)}.`
            : `${prefix}Warning: requested order (${requestedOrder}) is out of sequence; expected order is (${expectedOrder}). Resend with confirmOrder: true to confirm or set order to ${expectedOrder}.`;

    return new BadRequestException({
        statusCode: 400,
        error: 'Bad Request',
        code: 'ORDER_GAP_WARNING',
        requestedOrder,
        expectedOrder,
        message,
    });
}

/**
 * Ensures the given numeric order is not already used within the optional parent scope.
 */
export async function ensureUniqueOrder<T>(
    model: Model<T>,
    order: number,
    conflictMessage: string,
    parentFilter: Record<string, unknown> = {},
    excludeId?: string,
): Promise<void> {
    const query: Record<string, unknown> = {
        ...parentFilter,
        order,
    };

    if (excludeId) {
        query._id = { $ne: excludeId };
    }

    const existing = await model.findOne(query).select('_id').lean().exec();
    if (existing) {
        throw new ConflictException(conflictMessage);
    }
}

/**
 * Returns the next sequential order (maxOrder + 1, or 1 if empty) within parentFilter.
 */
export async function getNextOrder<T>(
    model: Model<T>,
    parentFilter: Record<string, unknown> = {},
    excludeId?: unknown,
): Promise<number> {
    const query: Record<string, unknown> = { ...parentFilter };
    if (excludeId !== undefined) {
        query._id = { $ne: excludeId };
    }

    const last = await model
        .findOne(query)
        .sort({ order: -1 })
        .select('order')
        .lean<{ order?: number }>()
        .exec();

    return typeof last?.order === 'number' ? last.order + 1 : 1;
}

/**
 * Resolves the order for a newly created document:
 * - If requestedOrder is omitted -> returns maxOrder + 1.
 * - If requestedOrder is already taken -> shifts all items with order >= requestedOrder by +1 (descending).
 * - If requestedOrder is free and != expectedOrder -> throws ORDER_GAP_WARNING unless confirmOrder is true.
 */
export async function resolveOrderForCreate<T>(
    model: Model<T>,
    requestedOrder: number | undefined,
    options: OrderOperationOptions = {},
): Promise<number> {
    const {
        parentFilter = {},
        confirmOrder = false,
        lang = AppLanguage.EN,
        errorPrefix,
    } = options;

    if (requestedOrder === undefined) {
        return getNextOrder(model, parentFilter);
    }

    const [expectedOrder, collision] = await Promise.all([
        getNextOrder(model, parentFilter),
        model.findOne({ ...parentFilter, order: requestedOrder }).select('_id').lean().exec(),
    ]);

    if (collision) {
        const docsToShift = await model
            .find({ ...parentFilter, order: { $gte: requestedOrder } })
            .sort({ order: -1 })
            .select('_id order')
            .lean<Array<{ _id: unknown; order: number }>>()
            .exec();

        if (docsToShift.length > 0) {
            await model.bulkWrite(
                docsToShift.map((doc) => ({
                    updateOne: {
                        filter: { _id: doc._id },
                        update: { $set: { order: doc.order + 1 } },
                    },
                })),
                { ordered: true },
            );
        }

        return requestedOrder;
    }

    if (requestedOrder !== expectedOrder && !confirmOrder) {
        throw buildOrderGapWarning(requestedOrder, expectedOrder, lang, errorPrefix);
    }

    return requestedOrder;
}

/**
 * Handles shifting sibling orders when updating an existing document's order within the SAME parent.
 * - If newOrder === oldOrder -> no-op.
 * - If newOrder is already taken -> moves target doc to a temp order, shifts intervening siblings, returns newOrder.
 * - If newOrder is free and out of sequence -> throws ORDER_GAP_WARNING unless confirmOrder is true.
 */
export async function shiftOrdersForUpdate<T>(
    model: Model<T>,
    docId: unknown,
    oldOrder: number,
    newOrder: number,
    options: OrderOperationOptions = {},
): Promise<number> {
    if (newOrder === oldOrder) {
        return newOrder;
    }

    const {
        parentFilter = {},
        confirmOrder = false,
        lang = AppLanguage.EN,
        errorPrefix,
    } = options;

    const collision = await model
        .findOne({ ...parentFilter, _id: { $ne: docId }, order: newOrder })
        .select('_id')
        .lean()
        .exec();

    if (!collision) {
        const maxOtherPlusOne = await getNextOrder(model, parentFilter, docId);
        const maxOtherOrder = maxOtherPlusOne - 1;
        // Expected end-of-list slot: if moving beyond maxOtherOrder, expected is max(maxOtherOrder, 1) when siblings exist
        const expectedOrder =
            maxOtherOrder === 0
                ? 1
                : newOrder < maxOtherOrder
                    ? maxOtherPlusOne
                    : Math.max(maxOtherOrder, oldOrder === maxOtherOrder + 1 ? oldOrder : maxOtherOrder);

        if (newOrder !== expectedOrder && !confirmOrder) {
            throw buildOrderGapWarning(newOrder, expectedOrder, lang, errorPrefix);
        }

        return newOrder;
    }

    // Move target doc temporarily out of the way so unique index never collides while shifting
    const nextMax = await getNextOrder(model, parentFilter);
    await model
        .updateOne({ _id: docId }, { $set: { order: nextMax + TEMP_ORDER_OFFSET } })
        .exec();

    if (newOrder < oldOrder) {
        // Moving UP (e.g. 4 -> 2): shift [newOrder .. oldOrder - 1] by +1 in descending order
        const docsToShift = await model
            .find({
                ...parentFilter,
                _id: { $ne: docId },
                order: { $gte: newOrder, $lt: oldOrder },
            })
            .sort({ order: -1 })
            .select('_id order')
            .lean<Array<{ _id: unknown; order: number }>>()
            .exec();

        if (docsToShift.length > 0) {
            await model.bulkWrite(
                docsToShift.map((doc) => ({
                    updateOne: {
                        filter: { _id: doc._id },
                        update: { $set: { order: doc.order + 1 } },
                    },
                })),
                { ordered: true },
            );
        }
    } else {
        // Moving DOWN (e.g. 2 -> 4): shift [oldOrder + 1 .. newOrder] by -1 in ascending order
        const docsToShift = await model
            .find({
                ...parentFilter,
                _id: { $ne: docId },
                order: { $gt: oldOrder, $lte: newOrder },
            })
            .sort({ order: 1 })
            .select('_id order')
            .lean<Array<{ _id: unknown; order: number }>>()
            .exec();

        if (docsToShift.length > 0) {
            await model.bulkWrite(
                docsToShift.map((doc) => ({
                    updateOne: {
                        filter: { _id: doc._id },
                        update: { $set: { order: doc.order - 1 } },
                    },
                })),
                { ordered: true },
            );
        }
    }

    return newOrder;
}

/**
 * Shifts all remaining siblings with order > deletedOrder down by -1 (in ascending order)
 * to close the gap left after deleting or moving out a document.
 */
export async function shiftOrdersAfterDelete<T>(
    model: Model<T>,
    deletedOrder: number,
    parentFilter: Record<string, unknown> = {},
): Promise<void> {
    if (typeof deletedOrder !== 'number') {
        return;
    }

    const docsToShift = await model
        .find({ ...parentFilter, order: { $gt: deletedOrder } })
        .sort({ order: 1 })
        .select('_id order')
        .lean<Array<{ _id: unknown; order: number }>>()
        .exec();

    if (docsToShift.length > 0) {
        await model.bulkWrite(
            docsToShift.map((doc) => ({
                updateOne: {
                    filter: { _id: doc._id },
                    update: { $set: { order: doc.order - 1 } },
                },
            })),
            { ordered: true },
        );
    }
}
