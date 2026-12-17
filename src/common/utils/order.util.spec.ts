import { describe, it, expect, vi } from 'vitest';
import { BadRequestException, ConflictException } from '@nestjs/common';
import {
    ensureUniqueOrder,
    getNextOrder,
    resolveOrderForCreate,
    shiftOrdersAfterDelete,
    shiftOrdersForUpdate,
} from './order.util.js';

function mockChain(result: unknown) {
    return {
        sort: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(result),
                }),
            }),
        }),
        select: vi.fn().mockReturnValue({
            lean: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(result),
            }),
        }),
    };
}

describe('order.util', () => {
    describe('ensureUniqueOrder', () => {
        it('passes when no document has the same order', async () => {
            const mockModel: any = {
                findOne: vi.fn().mockReturnValue(mockChain(null)),
            };

            await expect(
                ensureUniqueOrder(mockModel, 1, 'Order already exists.', { partId: 'p1' }),
            ).resolves.toBeUndefined();

            expect(mockModel.findOne).toHaveBeenCalledWith({ partId: 'p1', order: 1 });
        });

        it('throws ConflictException when a duplicate order exists in scope', async () => {
            const mockModel: any = {
                findOne: vi.fn().mockReturnValue(mockChain({ _id: 'existing-id' })),
            };

            await expect(
                ensureUniqueOrder(mockModel, 2, 'Order already exists.', { unitId: 'u1' }, 'current-id'),
            ).rejects.toThrow(ConflictException);
        });
    });

    describe('getNextOrder', () => {
        it('returns 1 when scope is empty', async () => {
            const mockModel: any = {
                findOne: vi.fn().mockReturnValue(mockChain(null)),
            };
            await expect(getNextOrder(mockModel, { partId: 'p1' })).resolves.toBe(1);
        });

        it('returns maxOrder + 1 when items exist', async () => {
            const mockModel: any = {
                findOne: vi.fn().mockReturnValue(mockChain({ order: 3 })),
            };
            await expect(getNextOrder(mockModel, { partId: 'p1' })).resolves.toBe(4);
        });
    });

    describe('resolveOrderForCreate', () => {
        it('auto-increments when requestedOrder is omitted', async () => {
            const mockModel: any = {
                findOne: vi.fn().mockReturnValue(mockChain({ order: 2 })),
            };
            const order = await resolveOrderForCreate(mockModel, undefined, { parentFilter: { partId: 'p1' } });
            expect(order).toBe(3);
        });

        it('shifts existing items >= requestedOrder by +1 in descending order on collision', async () => {
            const bulkWrite = vi.fn().mockResolvedValue({});
            const mockModel: any = {
                findOne: vi
                    .fn()
                    .mockReturnValueOnce(mockChain({ order: 3 })) // getNextOrder -> 4
                    .mockReturnValueOnce(mockChain({ _id: 'doc-2' })), // collision at 2
                find: vi.fn().mockReturnValue(
                    mockChain([
                        { _id: 'doc-3', order: 3 },
                        { _id: 'doc-2', order: 2 },
                    ]),
                ),
                bulkWrite,
            };

            const order = await resolveOrderForCreate(mockModel, 2, { parentFilter: { partId: 'p1' } });
            expect(order).toBe(2);
            expect(bulkWrite).toHaveBeenCalledWith(
                [
                    { updateOne: { filter: { _id: 'doc-3' }, update: { $set: { order: 4 } } } },
                    { updateOne: { filter: { _id: 'doc-2' }, update: { $set: { order: 3 } } } },
                ],
                { ordered: true },
            );
        });

        it('throws ORDER_GAP_WARNING when requestedOrder skips sequence without confirmOrder', async () => {
            const mockModel: any = {
                findOne: vi
                    .fn()
                    .mockReturnValueOnce(mockChain({ order: 3 })) // expected = 4
                    .mockReturnValueOnce(mockChain(null)), // no collision at 7
            };

            try {
                await resolveOrderForCreate(mockModel, 7, { lang: 'ar' });
                expect.unreachable('Should have thrown BadRequestException');
            } catch (err) {
                expect(err).toBeInstanceOf(BadRequestException);
                const resp = (err as BadRequestException).getResponse() as Record<string, unknown>;
                expect(resp.code).toBe('ORDER_GAP_WARNING');
                expect(resp.requestedOrder).toBe(7);
                expect(resp.expectedOrder).toBe(4);
            }
        });

        it('accepts out-of-sequence order when confirmOrder is true', async () => {
            const mockModel: any = {
                findOne: vi
                    .fn()
                    .mockReturnValueOnce(mockChain({ order: 3 }))
                    .mockReturnValueOnce(mockChain(null)),
            };

            const order = await resolveOrderForCreate(mockModel, 7, { confirmOrder: true });
            expect(order).toBe(7);
        });
    });

    describe('shiftOrdersForUpdate', () => {
        it('shifts intervening siblings +1 descending when moving up (4 -> 2)', async () => {
            const bulkWrite = vi.fn().mockResolvedValue({});
            const updateOne = vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) });
            const mockModel: any = {
                findOne: vi
                    .fn()
                    .mockReturnValueOnce(mockChain({ _id: 'doc-2' })) // collision at 2
                    .mockReturnValueOnce(mockChain({ order: 4 })), // getNextOrder -> 5
                updateOne,
                find: vi.fn().mockReturnValue(
                    mockChain([
                        { _id: 'doc-3', order: 3 },
                        { _id: 'doc-2', order: 2 },
                    ]),
                ),
                bulkWrite,
            };

            const order = await shiftOrdersForUpdate(mockModel, 'doc-4', 4, 2);
            expect(order).toBe(2);
            expect(updateOne).toHaveBeenCalledWith({ _id: 'doc-4' }, { $set: { order: 1_000_005 } });
            expect(bulkWrite).toHaveBeenCalledWith(
                [
                    { updateOne: { filter: { _id: 'doc-3' }, update: { $set: { order: 4 } } } },
                    { updateOne: { filter: { _id: 'doc-2' }, update: { $set: { order: 3 } } } },
                ],
                { ordered: true },
            );
        });

        it('shifts intervening siblings -1 ascending when moving down (2 -> 4)', async () => {
            const bulkWrite = vi.fn().mockResolvedValue({});
            const updateOne = vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) });
            const mockModel: any = {
                findOne: vi
                    .fn()
                    .mockReturnValueOnce(mockChain({ _id: 'doc-4' })) // collision at 4
                    .mockReturnValueOnce(mockChain({ order: 4 })), // getNextOrder -> 5
                updateOne,
                find: vi.fn().mockReturnValue(
                    mockChain([
                        { _id: 'doc-3', order: 3 },
                        { _id: 'doc-4', order: 4 },
                    ]),
                ),
                bulkWrite,
            };

            const order = await shiftOrdersForUpdate(mockModel, 'doc-2', 2, 4);
            expect(order).toBe(4);
            expect(bulkWrite).toHaveBeenCalledWith(
                [
                    { updateOne: { filter: { _id: 'doc-3' }, update: { $set: { order: 2 } } } },
                    { updateOne: { filter: { _id: 'doc-4' }, update: { $set: { order: 3 } } } },
                ],
                { ordered: true },
            );
        });

        it('throws ORDER_GAP_WARNING on update to non-existent out-of-sequence order without confirmOrder', async () => {
            const mockModel: any = {
                findOne: vi
                    .fn()
                    .mockReturnValueOnce(mockChain(null)) // no collision at 7
                    .mockReturnValueOnce(mockChain({ order: 4 })), // maxOther = 4
            };

            await expect(shiftOrdersForUpdate(mockModel, 'doc-2', 2, 7)).rejects.toThrow(BadRequestException);
        });
    });

    describe('shiftOrdersAfterDelete', () => {
        it('shifts items with order > deletedOrder by -1 in ascending order', async () => {
            const bulkWrite = vi.fn().mockResolvedValue({});
            const mockModel: any = {
                find: vi.fn().mockReturnValue(
                    mockChain([
                        { _id: 'doc-3', order: 3 },
                        { _id: 'doc-4', order: 4 },
                    ]),
                ),
                bulkWrite,
            };

            await shiftOrdersAfterDelete(mockModel, 2, { partId: 'p1' });
            expect(bulkWrite).toHaveBeenCalledWith(
                [
                    { updateOne: { filter: { _id: 'doc-3' }, update: { $set: { order: 2 } } } },
                    { updateOne: { filter: { _id: 'doc-4' }, update: { $set: { order: 3 } } } },
                ],
                { ordered: true },
            );
        });
    });
});
