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
