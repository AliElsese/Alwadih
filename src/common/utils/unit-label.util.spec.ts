import { describe, it, expect, vi } from 'vitest';
import { Types } from 'mongoose';
import { buildUnitLabels, syncUnitLabels } from './unit-label.util.js';

describe('unit-label.util', () => {
    it('formats bilingual labels accurately for 0, 1, 3, and 11 lessons', () => {
        expect(buildUnitLabels('الجزء الأول', 'Part 1', 0)).toEqual({
            labelAr: 'الجزء الأول - 0 درس',
            labelEn: 'Part 1 - 0 lessons',
        });

        expect(buildUnitLabels('الجزء الأول', 'Part 1', 1)).toEqual({
            labelAr: 'الجزء الأول - 1 درس',
            labelEn: 'Part 1 - 1 lesson',
        });

        expect(buildUnitLabels('الجزء الأول', 'Part 1', 3)).toEqual({
            labelAr: 'الجزء الأول - 3 دروس',
            labelEn: 'Part 1 - 3 lessons',
        });

        expect(buildUnitLabels('الجزء الأول', 'Part 1', 11)).toEqual({
            labelAr: 'الجزء الأول - 11 درس',
            labelEn: 'Part 1 - 11 lessons',
        });
    });

    it('syncUnitLabels recalculates and persists updated unit labels', async () => {
        const unitId = new Types.ObjectId();
        const partId = new Types.ObjectId();

        const mockUnitModel: any = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({ _id: unitId, partId }),
                    }),
                }),
            }),
            updateOne: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue({ modifiedCount: 1 }),
            }),
        };

        const mockPartModel: any = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({
                            _id: partId,
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                        }),
                    }),
                }),
            }),
        };

        const mockLessonModel: any = {
            countDocuments: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(3),
            }),
        };

        const result = await syncUnitLabels(mockUnitModel, mockPartModel, mockLessonModel, unitId);

        expect(result).toEqual({
            labelAr: 'الجزء الأول - 3 دروس',
            labelEn: 'Part 1 - 3 lessons',
        });
        expect(mockUnitModel.updateOne).toHaveBeenCalledWith(
            { _id: unitId },
            {
                $set: {
                    labelAr: 'الجزء الأول - 3 دروس',
                    labelEn: 'Part 1 - 3 lessons',
                },
            },
        );
    });
});
