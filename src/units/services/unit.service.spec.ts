import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Types } from 'mongoose';
import { UnitService } from './unit.service.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('UnitService (enriched GET responses)', () => {
    const partObjectId = new Types.ObjectId();
    const unit1ObjectId = new Types.ObjectId();
    const unit2ObjectId = new Types.ObjectId();
    const lesson1ObjectId = new Types.ObjectId();
    const lesson2ObjectId = new Types.ObjectId();

    const makeUnitDoc = (id: Types.ObjectId, nameAr: string, nameEn: string, order: number) => ({
        _id: id,
        nameAr,
        nameEn,
        labelAr: `الجزء الأول - ${order} درس`,
        labelEn: `Part 1 - ${order} lessons`,
        isPublished: true,
        order,
        partId: {
            _id: partObjectId,
            partNameAr: 'الجزء الأول',
            partNameEn: 'Part 1',
            order: 1,
        },
    });

    let unitModelMock: {
        find: ReturnType<typeof vi.fn>;
        findById: ReturnType<typeof vi.fn>;
    };
    let partModelMock: Record<string, unknown>;
    let lessonModelMock: {
        find: ReturnType<typeof vi.fn>;
    };
    let dayModelMock: {
        aggregate: ReturnType<typeof vi.fn>;
    };
    let cleanupServiceMock: Record<string, unknown>;
    let service: UnitService;

    beforeEach(() => {
        unitModelMock = {
            find: vi.fn(),
            findById: vi.fn(),
        };
        partModelMock = {};
        lessonModelMock = {
            find: vi.fn(),
        };
        dayModelMock = {
            aggregate: vi.fn(),
        };
        cleanupServiceMock = {};

        service = new UnitService(
            unitModelMock as never,
            partModelMock as never,
            lessonModelMock as never,
            dayModelMock as never,
            cleanupServiceMock as never,
        );
    });

    it('getAllUnits returns populated partId object and nested lessons with daysCount only', async () => {
        const units = [
            makeUnitDoc(unit1ObjectId, 'مخارج الحروف', 'Articulation Points', 1),
            makeUnitDoc(unit2ObjectId, 'صفات الحروف', 'Characteristics of Letters', 2),
        ];

        unitModelMock.find.mockReturnValue({
            sort: vi.fn().mockReturnValue({
                populate: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(units),
                    }),
                }),
            }),
        });

        lessonModelMock.find.mockReturnValue({
            select: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            {
                                _id: lesson1ObjectId,
                                nameAr: 'حروف الحلق',
                                nameEn: 'Throat Letters',
                                order: 1,
                                unitId: unit1ObjectId,
                            },
                            {
                                _id: lesson2ObjectId,
                                nameAr: 'حروف اللسان',
                                nameEn: 'Tongue Letters',
                                order: 2,
                                unitId: unit1ObjectId,
                            },
                        ]),
                    }),
                }),
            }),
        });

        dayModelMock.aggregate.mockReturnValue({
            exec: vi.fn().mockResolvedValue([
                { _id: lesson1ObjectId, count: 3 },
            ]),
        });

        const result = await service.getAllUnits({}, AppLanguage.EN);

        expect(result.count).toBe(2);
        expect(result.units[0]).toEqual({
            id: unit1ObjectId.toString(),
            nameAr: 'مخارج الحروف',
            nameEn: 'Articulation Points',
            labelAr: 'الجزء الأول - 1 درس',
            labelEn: 'Part 1 - 1 lessons',
            isPublished: true,
            order: 1,
            partId: {
                id: partObjectId.toString(),
                partNameAr: 'الجزء الأول',
                partNameEn: 'Part 1',
                order: 1,
            },
            lessonsCount: 2,
            lessons: [
                {
                    id: lesson1ObjectId.toString(),
                    nameAr: 'حروف الحلق',
                    nameEn: 'Throat Letters',
                    order: 1,
                    daysCount: 3,
                },
                {
                    id: lesson2ObjectId.toString(),
                    nameAr: 'حروف اللسان',
                    nameEn: 'Tongue Letters',
                    order: 2,
                    daysCount: 0,
                },
            ],
            updatedAt: null,
        });

        // Second unit has no lessons
        expect(result.units[1].lessonsCount).toBe(0);
        expect(result.units[1].lessons).toEqual([]);
        // Ensure no `days` key exists on returned lessons
        expect('days' in result.units[0].lessons[0]).toBe(false);
    });

    it('getUnitById returns populated partId object and nested lessons with daysCount', async () => {
        const unit = makeUnitDoc(unit1ObjectId, 'مخارج الحروف', 'Articulation Points', 1);

        unitModelMock.findById.mockReturnValue({
            populate: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(unit),
                }),
            }),
        });

        lessonModelMock.find.mockReturnValue({
            select: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            {
                                _id: lesson1ObjectId,
                                nameAr: 'حروف الحلق',
                                nameEn: 'Throat Letters',
                                order: 1,
                                unitId: unit1ObjectId,
                            },
                        ]),
                    }),
                }),
            }),
        });

        dayModelMock.aggregate.mockReturnValue({
            exec: vi.fn().mockResolvedValue([
                { _id: lesson1ObjectId, count: 2 },
            ]),
        });

        const result = await service.getUnitById(unit1ObjectId.toString(), AppLanguage.EN);

        expect(result.unit.partId).toEqual({
            id: partObjectId.toString(),
            partNameAr: 'الجزء الأول',
            partNameEn: 'Part 1',
            order: 1,
        });
        expect(result.unit.lessonsCount).toBe(1);
        expect(result.unit.lessons).toEqual([
            {
                id: lesson1ObjectId.toString(),
                nameAr: 'حروف الحلق',
                nameEn: 'Throat Letters',
                order: 1,
                daysCount: 2,
            },
        ]);
    });
});
