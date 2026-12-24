import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { LessonService } from './lesson.service.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('LessonService', () => {
    const part1Id = new Types.ObjectId();
    const part2Id = new Types.ObjectId();
    const unit1Id = new Types.ObjectId();
    const lesson1Id = new Types.ObjectId();
    const day1Id = new Types.ObjectId();

    let lessonModelMock: any;
    let unitModelMock: any;
    let partModelMock: any;
    let dayModelMock: any;
    let cleanupServiceMock: any;
    let service: LessonService;

    beforeEach(() => {
        lessonModelMock = {
            create: vi.fn(),
            find: vi.fn(),
            findOne: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(null),
                sort: vi.fn().mockReturnValue({
                    select: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue(null),
                        }),
                    }),
                }),
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
            exists: vi.fn().mockResolvedValue(null),
            countDocuments: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(1) }),
        };

        unitModelMock = {
            findById: vi.fn().mockImplementation((id: string) => ({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(
                            id.toString() === unit1Id.toString()
                                ? { _id: unit1Id, partId: part1Id }
                                : null,
                        ),
                    }),
                }),
            })),
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([{ _id: unit1Id }]),
                    }),
                }),
            }),
            findByIdAndUpdate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(null) }),
            updateOne: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(null) }),
        };

        partModelMock = {
            exists: vi.fn().mockImplementation(({ _id }: { _id: string }) =>
                Promise.resolve(_id === part1Id.toString() || _id === part2Id.toString() ? { _id } : null),
            ),
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({
                            _id: part1Id,
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                        }),
                    }),
                }),
            }),
        };

        dayModelMock = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    sort: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue([
                                {
                                    _id: day1Id,
                                    nameAr: 'اليوم الأول',
                                    nameEn: 'Day 1',
                                    order: 1,
                                    pattern: 'PATTERN_1',
                                    dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                                    fromPage: 1,
                                    toPage: 3,
                                    expectedTime: 15,
                                    isPublished: true,
                                    lessonId: lesson1Id,
                                },
                            ]),
                        }),
                    }),
                }),
            }),
        };

        cleanupServiceMock = {};

        service = new LessonService(
            lessonModelMock,
            unitModelMock,
            partModelMock,
            dayModelMock,
            cleanupServiceMock,
        );
    });

    it('rejects createLesson when toPage < fromPage', async () => {
        await expect(
            service.createLesson(
                {
                    nameAr: 'درس 1',
                    nameEn: 'Lesson 1',
                    partId: part1Id.toString(),
                    unitId: unit1Id.toString(),
                    fromPage: 10,
                    toPage: 5,
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);
    });

    it('rejects createLesson when unitId does not belong to partId', async () => {
        await expect(
            service.createLesson(
                {
                    nameAr: 'درس 1',
                    nameEn: 'Lesson 1',
                    partId: part2Id.toString(),
                    unitId: unit1Id.toString(),
                    fromPage: 1,
                    toPage: 5,
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);
    });

    it('creates lesson with days=0, fromPage, toPage, isPublished without storing partId, and returns partId in response', async () => {
        const createdDoc: any = {
            _id: lesson1Id,
            nameAr: 'درس 1',
            nameEn: 'Lesson 1',
            days: 0,
            fromPage: 1,
            toPage: 5,
            isPublished: false,
            order: 1,
            unitId: {
                _id: unit1Id,
                nameAr: 'وحدة 1',
                nameEn: 'Unit 1',
                labelAr: 'الجزء الأول - 1 درس',
                labelEn: 'Part 1 - 1 lesson',
                partId: part1Id,
            },
            populate: vi.fn().mockResolvedValue(undefined),
        };
        lessonModelMock.create.mockResolvedValue(createdDoc);

        const res = await service.createLesson(
            {
                nameAr: 'درس 1',
                nameEn: 'Lesson 1',
                partId: part1Id.toString(),
                unitId: unit1Id.toString(),
                fromPage: 1,
                toPage: 5,
                isPublished: false,
                order: 1,
            },
            AppLanguage.EN,
        );

        const createPayload = lessonModelMock.create.mock.calls[0][0];
        expect(createPayload.days).toBe(0);
        expect(createPayload.fromPage).toBe(1);
        expect(createPayload.toPage).toBe(5);
        expect(createPayload.isPublished).toBe(false);
        expect('partId' in createPayload).toBe(false);

        expect(res.lesson.partId).toBe(part1Id.toString());
        expect(res.lesson.days).toBe(0);
        expect(res.lesson.fromPage).toBe(1);
        expect(res.lesson.toPage).toBe(5);
        expect(res.lesson.isPublished).toBe(false);
    });

    it('getAllLessons filters by partId and returns partId on each lesson', async () => {
        const lessonDoc = {
            _id: lesson1Id,
            nameAr: 'درس 1',
            nameEn: 'Lesson 1',
            days: 2,
            fromPage: 1,
            toPage: 5,
            isPublished: true,
            order: 1,
            unitId: {
                _id: unit1Id,
                nameAr: 'وحدة 1',
                nameEn: 'Unit 1',
                labelAr: 'الجزء الأول - 1 درس',
                labelEn: 'Part 1 - 1 lesson',
                partId: part1Id,
            },
        };

        lessonModelMock.find.mockReturnValue({
            sort: vi.fn().mockReturnValue({
                populate: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([lessonDoc]),
                    }),
                }),
            }),
        });

        const res = await service.getAllLessons({ partId: part1Id.toString() }, AppLanguage.EN);

        expect(unitModelMock.find).toHaveBeenCalledWith({ partId: part1Id.toString() });
        expect(lessonModelMock.find).toHaveBeenCalledWith({ unitId: { $in: [unit1Id] } });
        expect(res.count).toBe(1);
        expect(res.lessons[0].partId).toBe(part1Id.toString());
        expect(res.lessons[0].daysCount).toBe(1);
        expect(res.lessons[0].days).toEqual([
            {
                id: day1Id.toString(),
                nameAr: 'اليوم الأول',
                nameEn: 'Day 1',
                order: 1,
                pattern: 'PATTERN_1',
                dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
                fromPage: 1,
                toPage: 3,
                expectedTime: 15,
                isPublished: true,
            },
        ]);
    });
});
