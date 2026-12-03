import { describe, it, expect, vi } from 'vitest';
import { ConflictException } from '@nestjs/common';
import { ensureUniqueOrder } from './order.util.js';

describe('ensureUniqueOrder', () => {
    it('passes when no document has the same order', async () => {
        const mockModel: any = {
            findOne: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
        };

        await expect(
            ensureUniqueOrder(mockModel, 1, 'Order already exists.', { partId: 'p1' }),
        ).resolves.toBeUndefined();

        expect(mockModel.findOne).toHaveBeenCalledWith({ partId: 'p1', order: 1 });
    });

    it('throws ConflictException when a duplicate order exists in scope', async () => {
        const mockModel: any = {
            findOne: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({ _id: 'existing-id' }),
                    }),
                }),
            }),
        };

        await expect(
            ensureUniqueOrder(mockModel, 2, 'Order already exists.', { unitId: 'u1' }, 'current-id'),
        ).rejects.toThrow(ConflictException);

        expect(mockModel.findOne).toHaveBeenCalledWith({
            unitId: 'u1',
            order: 2,
            _id: { $ne: 'current-id' },
        });
    });
});
