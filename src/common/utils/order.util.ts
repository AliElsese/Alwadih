import { ConflictException } from '@nestjs/common';
import { Model } from 'mongoose';

/**
 * Ensures the given numeric order is not already used within the optional parent scope.
 */
export async function ensureUniqueOrder<T>(
    model: Model<T>,
    order: number,
    conflictMessage: string,
    parentFilter: Record<string, unknown> = {},
    excludeId?: unknown,
): Promise<void> {
    const query: Record<string, unknown> = {
        ...parentFilter,
        order,
    };

    if (excludeId !== undefined) {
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
 * - If requestedOrder is omitted -> auto-increments (maxOrder + 1, or 1 if empty).
 * - If requestedOrder is provided -> verifies it is not already taken (throws 409 Conflict).
 */
export async function resolveOrderForCreate<T>(
    model: Model<T>,
    requestedOrder: number | undefined,
    conflictMessage: string,
    parentFilter: Record<string, unknown> = {},
): Promise<number> {
    if (requestedOrder === undefined) {
        return getNextOrder(model, parentFilter);
    }

    await ensureUniqueOrder(model, requestedOrder, conflictMessage, parentFilter);
    return requestedOrder;
}

/**
 * Validates a new order when updating an existing document within the same parent:
 * - If newOrder === oldOrder -> no-op.
 * - Otherwise verifies newOrder is not already taken by another sibling (throws 409 Conflict).
 */
export async function resolveOrderForUpdate<T>(
    model: Model<T>,
    docId: unknown,
    oldOrder: number,
    newOrder: number,
    conflictMessage: string,
    parentFilter: Record<string, unknown> = {},
): Promise<number> {
    if (newOrder === oldOrder) {
        return newOrder;
    }

    await ensureUniqueOrder(model, newOrder, conflictMessage, parentFilter, docId);
    return newOrder;
}

/**
 * Resequences all remaining siblings within parentFilter to contiguous 1..N order
 * based on their current (order, createdAt) ordering after a delete or move-out.
 */
export async function resequenceOrdersAfterDelete<T>(
    model: Model<T>,
    parentFilter: Record<string, unknown> = {},
): Promise<void> {
    const remaining = await model
        .find(parentFilter)
        .sort({ order: 1, createdAt: 1 })
        .select('_id order')
        .lean<Array<{ _id: unknown; order: number }>>()
        .exec();

    const ops = remaining
        .map((doc, idx) => ({ doc, nextOrder: idx + 1 }))
        .filter(({ doc, nextOrder }) => doc.order !== nextOrder)
        .map(({ doc, nextOrder }) => ({
            updateOne: {
                filter: { _id: doc._id },
                update: { $set: { order: nextOrder } },
            },
        }));

    if (ops.length > 0) {
        await model.bulkWrite(ops, { ordered: true });
    }
}
