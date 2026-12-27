import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import type { Model } from 'mongoose';
import {
    ensureUniqueOrder,
    getNextOrder,
    resequenceOrdersAfterDelete,
    resolveOrderForCreate,
    resolveOrderForUpdate,
} from './order.util.js';

function createQueryChain<T>(result: T) {
    const chain = {
        sort: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        lean: vi.fn().mockReturnThis(),
        exec: vi.fn().mockResolvedValue(result),
    };
    return chain;
}

describe('order.util', () => {
    describe('getNextOrder', () => {
        it('returns 1 when collection is empty', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain(null)),
            } as unknown as Model<unknown>;

            expect(await getNextOrder(mockModel, { partId: 'p1' })).toBe(1);
        });

        it('returns maxOrder + 1 when documents exist', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain({ order: 4 })),
            } as unknown as Model<unknown>;

            expect(await getNextOrder(mockModel, { partId: 'p1' })).toBe(5);
        });
    });

    describe('ensureUniqueOrder', () => {
        it('throws ConflictException when order already exists', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain({ _id: 'existing-id' })),
            } as unknown as Model<unknown>;

            await expect(
                ensureUniqueOrder(mockModel, 2, 'Order already exists.', { partId: 'p1' }),
            ).rejects.toThrow(ConflictException);
        });

        it('passes when order does not exist', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain(null)),
            } as unknown as Model<unknown>;

            await expect(
                ensureUniqueOrder(mockModel, 2, 'Order already exists.', { partId: 'p1' }),
            ).resolves.toBeUndefined();
        });
    });

    describe('resolveOrderForCreate', () => {
        it('auto-increments when requestedOrder is omitted', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain({ order: 3 })),
            } as unknown as Model<unknown>;

            const order = await resolveOrderForCreate(mockModel, undefined, 'Conflict', { partId: 'p1' });
            expect(order).toBe(4);
        });

        it('accepts explicit non-duplicate order without gap warning', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain(null)),
            } as unknown as Model<unknown>;

            const order = await resolveOrderForCreate(mockModel, 7, 'Conflict', { partId: 'p1' });
            expect(order).toBe(7);
        });

        it('throws ConflictException when explicit order already exists', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain({ _id: 'doc-2' })),
            } as unknown as Model<unknown>;

            await expect(
                resolveOrderForCreate(mockModel, 2, 'Order already exists.', { partId: 'p1' }),
            ).rejects.toThrow(ConflictException);
        });
    });

    describe('resolveOrderForUpdate', () => {
        it('returns immediately when newOrder equals oldOrder', async () => {
            const mockModel = {
                findOne: vi.fn(),
            } as unknown as Model<unknown>;

            const order = await resolveOrderForUpdate(mockModel, 'doc-1', 2, 2, 'Conflict');
            expect(order).toBe(2);
            expect(mockModel.findOne).not.toHaveBeenCalled();
        });

        it('throws ConflictException when newOrder collides with another sibling', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain({ _id: 'doc-other' })),
            } as unknown as Model<unknown>;

            await expect(
                resolveOrderForUpdate(mockModel, 'doc-1', 1, 3, 'Order already exists.'),
            ).rejects.toThrow(ConflictException);
        });

        it('accepts newOrder when it is free', async () => {
            const mockModel = {
                findOne: vi.fn().mockReturnValue(createQueryChain(null)),
            } as unknown as Model<unknown>;

            const order = await resolveOrderForUpdate(mockModel, 'doc-1', 1, 5, 'Conflict');
            expect(order).toBe(5);
        });
    });

    describe('resequenceOrdersAfterDelete', () => {
        it('resequences all remaining documents to contiguous 1..N order', async () => {
            const bulkWrite = vi.fn().mockResolvedValue({});
            const mockModel = {
                find: vi.fn().mockReturnValue(
                    createQueryChain([
                        { _id: 'doc-1', order: 1 },
                        { _id: 'doc-3', order: 3 },
                        { _id: 'doc-5', order: 5 },
                    ]),
                ),
                bulkWrite,
            } as unknown as Model<unknown>;

            await resequenceOrdersAfterDelete(mockModel, { partId: 'p1' });

            expect(bulkWrite).toHaveBeenCalledWith(
                [
                    { updateOne: { filter: { _id: 'doc-3' }, update: { $set: { order: 2 } } } },
                    { updateOne: { filter: { _id: 'doc-5' }, update: { $set: { order: 3 } } } },
                ],
                { ordered: true },
            );
        });

        it('skips bulkWrite when remaining orders are already contiguous 1..N', async () => {
            const bulkWrite = vi.fn();
            const mockModel = {
                find: vi.fn().mockReturnValue(
                    createQueryChain([
                        { _id: 'doc-1', order: 1 },
                        { _id: 'doc-2', order: 2 },
                    ]),
                ),
                bulkWrite,
            } as unknown as Model<unknown>;

            await resequenceOrdersAfterDelete(mockModel);
            expect(bulkWrite).not.toHaveBeenCalled();
        });
    });
});
