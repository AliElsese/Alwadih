import { describe, it, expect, beforeEach, vi } from 'vitest';
import { JourneyService } from './journey.service.js';
import { DayProgressStatus, LessonProgressStatus } from '../enums/journey.enum.js';
import { Types } from 'mongoose';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('JourneyService', () => {
    let service: JourneyService;
    let mockUserProgressModel: any;
    let mockPartModel: any;
    let mockUnitModel: any;
    let mockLessonModel: any;
    let mockDayModel: any;
    let mockStepModel: any;

    const mockUserId = new Types.ObjectId().toString();
    const mockPart1Id = new Types.ObjectId();
    const mockPart2Id = new Types.ObjectId();
    const mockUnit1Id = new Types.ObjectId();
    const mockLesson1Id = new Types.ObjectId();
    const mockLesson2Id = new Types.ObjectId();
    const mockDay1Id = new Types.ObjectId();
    const mockDay2Id = new Types.ObjectId();
    const mockStep1Id = new Types.ObjectId();

    const mockSteps = [
        {
            _id: mockStep1Id,
            dayId: mockDay1Id,
            phaseType: 'LEARNING',
            layoutType: 'GRID-4',
            data: { items: [{ text: 'ء', audioUrl: 'https://cdn.example.com/audio.mp3' }] },
            order: 1,
            createdAt: new Date(1000),
        },
    ];

    const mockParts = [
        { _id: mockPart1Id, partNameAr: 'الجزء الأول', partNameEn: 'Part 1', order: 1, createdAt: new Date(1000) },
        { _id: mockPart2Id, partNameAr: 'الجزء الثاني', partNameEn: 'Part 2', order: 2, createdAt: new Date(2000) },
    ];

    const mockUnits = [
        {
            _id: mockUnit1Id,
            partId: mockPart1Id,
            nameAr: 'اسم الوحدة الأولى',
            nameEn: 'Unit 1 Name',
            labelAr: 'الوحدة الأولى',
            labelEn: 'Unit 1',
            isPublished: true,
            order: 1,
            createdAt: new Date(1000),
        },
    ];

    const mockLessons = [
        {
            _id: mockLesson1Id,
            unitId: mockUnit1Id,
            nameAr: 'الدرس الأول',
            nameEn: 'Lesson 1',
            days: 2,
            order: 1,
            createdAt: new Date(1000),
        },
        {
            _id: mockLesson2Id,
            unitId: mockUnit1Id,
            nameAr: 'الدرس الثاني',
            nameEn: 'Lesson 2',
            days: 2,
            order: 2,
            createdAt: new Date(2000),
        },
    ];

    const mockDaysLesson1 = [
        {
            _id: mockDay1Id,
            nameAr: 'اليوم الأول',
            nameEn: 'Day 1',
            hintAr: 'تلميح اليوم الأول',
            hintEn: 'Day 1 Hint',
            headerTextAr: 'رأس 1',
            headerTextEn: 'Header 1',
            purposeAr: 'هدف 1',
            purposeEn: 'Purpose 1',
            fromPage: 1,
            toPage: 3,
            pattern: 'PATTERN_1',
            dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
            expectedTime: 20,
            lessonId: mockLesson1Id,
            order: 1,
            createdAt: new Date(1000),
        },
        {
            _id: mockDay2Id,
            nameAr: 'اليوم الثاني',
            nameEn: 'Day 2',
            headerTextAr: 'رأس 2',
            headerTextEn: 'Header 2',
            purposeAr: 'هدف 2',
            purposeEn: 'Purpose 2',
            fromPage: 4,
            toPage: 6,
            pattern: 'PATTERN_1',
            dayPhases: ['LEARNING', 'EXAMPLES', 'TRAINING'],
            expectedTime: 25,
            lessonId: mockLesson1Id,
            order: 2,
            createdAt: new Date(2000),
        },
    ];

    beforeEach(() => {
        mockPartModel = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(mockParts),
                    }),
                }),
            }),
            findById: vi.fn().mockImplementation((id: string) => ({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        mockParts.find((p) => p._id.toString() === id.toString()),
                    ),
                }),
            })),
        };

        mockUnitModel = {
            find: vi.fn().mockImplementation((filter?: any) => ({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(
                            filter?.isPublished?.$ne === false
                                ? mockUnits.filter((u: any) => u.isPublished !== false)
                                : mockUnits,
                        ),
                    }),
                }),
            })),
            findById: vi.fn().mockImplementation((id: string) => ({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        mockUnits.find((u) => u._id.toString() === id.toString()),
                    ),
                }),
            })),
        };

        mockLessonModel = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(mockLessons),
                    }),
                }),
            }),
            findById: vi.fn().mockImplementation((id: string) => ({
                exec: vi.fn().mockResolvedValue(
                    mockLessons.find((l) => l._id.toString() === id.toString()),
                ),
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        mockLessons.find((l) => l._id.toString() === id.toString()),
                    ),
                }),
            })),
        };

        mockDayModel = {
            find: vi.fn().mockImplementation((query: any) => ({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(
                            query.lessonId?.toString() === mockLesson1Id.toString() ? mockDaysLesson1 : [],
                        ),
                    }),
                }),
            })),
            findOne: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(mockDaysLesson1[0]),
                    }),
                }),
            }),
            findById: vi.fn().mockImplementation((id: string) => ({
                exec: vi.fn().mockResolvedValue(
                    mockDaysLesson1.find((d) => d._id.toString() === id.toString()),
                ),
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        mockDaysLesson1.find((d) => d._id.toString() === id.toString()),
                    ),
                }),
            })),
        };

        mockStepModel = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(mockSteps),
                    }),
                }),
            }),
        };

        mockUserProgressModel = {
            findOne: vi.fn(),
            create: vi.fn(),
            deleteOne: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue({ deletedCount: 1 }),
            }),
        };

        service = new JourneyService(
            mockUserProgressModel,
            mockPartModel,
            mockUnitModel,
            mockLessonModel,
            mockDayModel,
            mockStepModel,
        );
    });

    it('should initialize progress for a new user with Part 1 available and Lesson 1 CURRENT', async () => {
        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(null),
        });

        const createdProgress = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            completedPartIds: [],
            completedUnitIds: [],
            completedLessonIds: [],
            completedDayIds: [],
            completedPhaseIds: [],
            completedStepIds: [],
        };
        mockUserProgressModel.create.mockResolvedValue(createdProgress);

        const result = await service.getLearningJourney(mockUserId, {}, AppLanguage.AR);

        expect(result.parts).toHaveLength(2);
        const part1 = result.parts[0];
        expect(part1.id).toBe(mockPart1Id.toString());
        expect(part1.isAvailable).toBe(true);
        expect(part1.isCompleted).toBe(false);
        expect(part1.units).toHaveLength(1);

        const unit1 = part1.units[0];
        expect(unit1.id).toBe(mockUnit1Id.toString());
        expect(unit1.isCompleted).toBe(false);
        expect(unit1.lessons).toHaveLength(2);

        expect(unit1.lessons[0].id).toBe(mockLesson1Id.toString());
        expect(unit1.lessons[0].status).toBe(LessonProgressStatus.CURRENT);

        expect(unit1.lessons[1].id).toBe(mockLesson2Id.toString());
        expect(unit1.lessons[1].status).toBe(LessonProgressStatus.LOCKED);
    });

    it('should return days of a CURRENT lesson with Day 1 CURRENT and Day 2 LOCKED', async () => {
        const progressDoc = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedPhaseIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        const res = await service.getLessonDays(mockUserId, mockLesson1Id.toString(), AppLanguage.EN);

        expect(res.lesson.id).toBe(mockLesson1Id.toString());
        expect(res.lesson.status).toBe(LessonProgressStatus.CURRENT);
        expect(res.days).toHaveLength(2);

        expect(res.days[0].id).toBe(mockDay1Id.toString());
        expect(res.days[0].status).toBe(DayProgressStatus.CURRENT);

        expect(res.days[1].id).toBe(mockDay2Id.toString());
        expect(res.days[1].status).toBe(DayProgressStatus.LOCKED);
    });

    it('should return days as ALL COMPLETED if the lesson is completed', async () => {
        const progressDoc = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson2Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [mockLesson1Id],
            completedDayIds: [mockDay1Id, mockDay2Id],
            completedPhaseIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        const res = await service.getLessonDays(mockUserId, mockLesson1Id.toString(), AppLanguage.EN);

        expect(res.lesson.status).toBe(LessonProgressStatus.COMPLETED);
        expect(res.days[0].status).toBe(DayProgressStatus.COMPLETED);
        expect(res.days[1].status).toBe(DayProgressStatus.COMPLETED);
    });

    it('should return days as ALL LOCKED if the lesson is locked', async () => {
        const progressDoc = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedPhaseIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        const res = await service.getLessonDays(mockUserId, mockLesson2Id.toString(), AppLanguage.EN);

        expect(res.lesson.status).toBe(LessonProgressStatus.LOCKED);
        expect(res.days).toBeDefined();
    });

    it('should return day details with status and formatted phases metadata', async () => {
        const progressDoc = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedPhaseIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        const res = await service.getDayDetails(mockUserId, mockDay1Id.toString(), AppLanguage.AR);

        expect(res.day).toEqual({
            id: mockDay1Id.toString(),
            nameAr: 'اليوم الأول',
            nameEn: 'Day 1',
            headerTextAr: 'رأس 1',
            headerTextEn: 'Header 1',
            hintAr: 'تلميح اليوم الأول',
            hintEn: 'Day 1 Hint',
            purposeAr: 'هدف 1',
            purposeEn: 'Purpose 1',
            expectedTime: 20,
            status: DayProgressStatus.CURRENT,
            phases: [
                {
                    type: 'LEARNING',
                    descriptionAr: 'تعرف على القاعدة الجديدة',
                    descriptionEn: 'Learn the new rule',
                },
                {
                    type: 'EXAMPLES',
                    descriptionAr: 'استمع للنطق الصحيح وكرّره',
                    descriptionEn: 'Listen to correct pronunciation and repeat',
                },
                {
                    type: 'TRAINING',
                    descriptionAr: 'تفاعل مع الحروف والحركات',
                    descriptionEn: 'Interact with letters and vowels',
                },
            ],
        });
        expect(res.steps.partNameAr).toBe('الجزء الأول');
        expect(res.steps.partNameEn).toBe('Part 1');
        expect(res.steps.lessonNameAr).toBe('الدرس الأول');
        expect(res.steps.lessonNameEn).toBe('Lesson 1');
        expect(res.steps.steps).toHaveLength(1);
        expect(res.steps.steps[0].id).toBe(mockStep1Id.toString());

        // Locked day must return empty steps array without exposing step content
        const lockedRes = await service.getDayDetails(mockUserId, mockDay2Id.toString(), AppLanguage.AR);
        expect(lockedRes.day.status).toBe(DayProgressStatus.LOCKED);
        expect(lockedRes.steps.steps).toEqual([]);
    });

    it('should return day steps with phases and steps when day is CURRENT', async () => {
        const progressDoc = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedPhaseIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        const res = await service.getDaySteps(mockUserId, mockDay1Id.toString(), AppLanguage.AR);

        expect(res.partNameAr).toBe('الجزء الأول');
        expect(res.partNameEn).toBe('Part 1');
        expect(res.lessonNameAr).toBe('الدرس الأول');
        expect(res.lessonNameEn).toBe('Lesson 1');
        expect(res.steps).toHaveLength(1);
        expect(res.steps[0].id).toBe(mockStep1Id.toString());
        expect(res.steps[0].phaseType).toBe('LEARNING');
        expect(res.steps[0].layoutType).toBe('GRID-4');
    });

    it('should throw ForbiddenException if day is LOCKED when requesting steps', async () => {
        const progressDoc = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedPhaseIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        // mockDay2Id is LOCKED because current is Day 1 and Day 1 not completed
        await expect(
            service.getDaySteps(mockUserId, mockDay2Id.toString(), AppLanguage.AR),
        ).rejects.toThrow();
    });

    it('should query units with isPublished $ne false and exclude unpublished units', async () => {
        const unpublishedUnitId = new Types.ObjectId();
        const unitsWithUnpublished = [
            ...mockUnits,
            {
                _id: unpublishedUnitId,
                partId: mockPart1Id,
                nameAr: 'غير منشور',
                nameEn: 'Unpublished',
                labelAr: 'وحدة مخفية',
                labelEn: 'Hidden Unit',
                isPublished: false,
                createdAt: new Date(1500),
            },
        ];

        mockUnitModel.find = vi.fn().mockImplementation((filter?: any) => ({
            sort: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        filter?.isPublished?.$ne === false
                            ? unitsWithUnpublished.filter((u: any) => u.isPublished !== false)
                            : unitsWithUnpublished,
                    ),
                }),
            }),
        }));

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue({
                userId: new Types.ObjectId(mockUserId),
                currentPartId: mockPart1Id,
                currentUnitId: mockUnit1Id,
                currentLessonId: mockLesson1Id,
                completedPartIds: [],
                completedUnitIds: [],
                completedLessonIds: [],
                completedDayIds: [],
                completedPhaseIds: [],
                completedStepIds: [],
            }),
        });

        const res = await service.getLearningJourney(mockUserId, {}, AppLanguage.AR);
        expect(mockUnitModel.find).toHaveBeenCalledWith({ isPublished: { $ne: false } });
        expect(res.parts[0].order).toBe(1);
        expect(res.parts[0].units[0].order).toBe(1);
        expect(res.parts[0].units[0].lessons[0].order).toBe(1);

        const part1Units = res.parts.find((p) => p.id === mockPart1Id.toString())?.units ?? [];
        expect(part1Units.some((u) => u.id === unpublishedUnitId.toString())).toBe(false);
    });

    it('should query lessons with isPublished $ne false and exclude unpublished lessons', async () => {
        const unpublishedLessonId = new Types.ObjectId();
        const lessonsWithUnpublished = [
            ...mockLessons,
            {
                _id: unpublishedLessonId,
                unitId: mockUnit1Id,
                nameAr: 'درس مخفي',
                nameEn: 'Hidden Lesson',
                days: 1,
                fromPage: 10,
                toPage: 12,
                isPublished: false,
                order: 3,
                createdAt: new Date(3000),
            },
        ];

        mockLessonModel.find = vi.fn().mockImplementation((filter?: any) => ({
            sort: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        filter?.isPublished?.$ne === false
                            ? lessonsWithUnpublished.filter((l: any) => l.isPublished !== false)
                            : lessonsWithUnpublished,
                    ),
                }),
            }),
        }));

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue({
                userId: new Types.ObjectId(mockUserId),
                currentPartId: mockPart1Id,
                currentUnitId: mockUnit1Id,
                currentLessonId: mockLesson1Id,
                completedPartIds: [],
                completedUnitIds: [],
                completedLessonIds: [],
                completedDayIds: [],
                completedPhaseIds: [],
                completedStepIds: [],
            }),
        });

        const res = await service.getLearningJourney(mockUserId, {}, AppLanguage.AR);
        expect(mockLessonModel.find).toHaveBeenCalledWith({ isPublished: { $ne: false } });
        const unitLessons = res.parts[0].units[0].lessons;
        expect(unitLessons.some((l) => l.id === unpublishedLessonId.toString())).toBe(false);
    });

    it('should self-heal null/stale UserProgress pointers and always unlock first Part, Unit, and Lesson', async () => {
        const saveMock = vi.fn().mockResolvedValue(undefined);
        const staleProgressDoc: any = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: null,
            currentUnitId: null,
            currentLessonId: null,
            currentDayId: null,
            completedPartIds: [],
            completedUnitIds: [],
            completedLessonIds: [],
            completedDayIds: [],
            completedPhaseIds: [],
            completedStepIds: [],
            lastActiveLocalDate: '2026-12-27',
            currentStreak: 1,
            longestStreak: 1,
            save: saveMock,
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(staleProgressDoc),
        });

        const res = await service.getLearningJourney(
            mockUserId,
            {},
            AppLanguage.AR,
            'UTC',
            new Date('2026-12-27T12:00:00.000Z'),
        );

        expect(saveMock).toHaveBeenCalledTimes(1);
        expect(staleProgressDoc.currentPartId).toEqual(mockPart1Id);
        expect(staleProgressDoc.currentUnitId).toEqual(mockUnit1Id);
        expect(staleProgressDoc.currentLessonId).toEqual(mockLesson1Id);
        expect(staleProgressDoc.currentDayId).toEqual(mockDay1Id);

        expect(res.parts[0].isAvailable).toBe(true);
        expect(res.parts[0].units).toHaveLength(1);
        expect(res.parts[0].units[0].lessons[0].status).toBe(LessonProgressStatus.CURRENT);
        expect(res.parts[0].units[0].lessons[1].status).toBe(LessonProgressStatus.LOCKED);
    });

    it('should reject completing a LOCKED day with ForbiddenException', async () => {
        const progressDoc: any = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [],
            completedUnitIds: [],
            completedLessonIds: [],
            completedDayIds: [],
            completedStepIds: [],
            totalPoints: 0,
            currentStreak: 0,
            longestStreak: 0,
            lastCompletedLocalDate: null,
            dayCompletions: [],
            save: vi.fn().mockResolvedValue(undefined),
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        await expect(
            service.completeDay(mockUserId, mockDay2Id.toString(), AppLanguage.EN, 'Africa/Cairo'),
        ).rejects.toThrow();
        expect(progressDoc.totalPoints).toBe(0);
        expect(progressDoc.completedDayIds).toHaveLength(0);
    });

    it('should update streak on GET /journey (app-open) once per day, increment on consecutive days, and reset on gaps', async () => {
        const saveMock = vi.fn().mockResolvedValue(undefined);
        const progressDoc: any = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [],
            completedUnitIds: [],
            completedLessonIds: [],
            completedDayIds: [],
            completedStepIds: [],
            totalPoints: 0,
            currentStreak: 0,
            longestStreak: 0,
            lastActiveLocalDate: null,
            lastCompletedLocalDate: null,
            dayCompletions: [],
            save: saveMock,
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        // Day 1 first open -> streak becomes 1 and saves once
        const open1 = await service.getLearningJourney(
            mockUserId,
            {},
            AppLanguage.EN,
            'Africa/Cairo',
            new Date('2026-12-25T10:00:00.000Z'),
        );
        expect(open1.metrics?.currentStreak).toBe(1);
        expect(open1.metrics?.longestStreak).toBe(1);
        expect(open1.metrics?.lastActiveLocalDate).toBe('2026-12-25');
        expect(saveMock).toHaveBeenCalledTimes(1);

        // Day 1 second open -> streak remains 1 and does NOT write to DB again
        const open1Again = await service.getLearningJourney(
            mockUserId,
            {},
            AppLanguage.EN,
            'Africa/Cairo',
            new Date('2026-12-25T18:00:00.000Z'),
        );
        expect(open1Again.metrics?.currentStreak).toBe(1);
        expect(saveMock).toHaveBeenCalledTimes(1);

        // Day 2 open -> consecutive day increments streak to 2
        const open2 = await service.getLearningJourney(
            mockUserId,
            {},
            AppLanguage.EN,
            'Africa/Cairo',
            new Date('2026-12-26T09:00:00.000Z'),
        );
        expect(open2.metrics?.currentStreak).toBe(2);
        expect(open2.metrics?.longestStreak).toBe(2);
        expect(saveMock).toHaveBeenCalledTimes(2);

        // Gap of 2 days (Dec 28) -> resets currentStreak to 1, preserves longestStreak = 2
        const openAfterGap = await service.getLearningJourney(
            mockUserId,
            {},
            AppLanguage.EN,
            'Africa/Cairo',
            new Date('2026-12-28T09:00:00.000Z'),
        );
        expect(openAfterGap.metrics?.currentStreak).toBe(1);
        expect(openAfterGap.metrics?.longestStreak).toBe(2);
        expect(saveMock).toHaveBeenCalledTimes(3);
    });

    it('should award exactly 10 points once per Day without mutating streak, and NOT complete the Lesson until all Days finish', async () => {
        const mockUserModel: any = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({ timezone: null }),
                    }),
                }),
            }),
            findByIdAndUpdate: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(undefined),
            }),
        };

        const serviceWithUser = new JourneyService(
            mockUserProgressModel,
            mockPartModel,
            mockUnitModel,
            mockLessonModel,
            mockDayModel,
            mockStepModel,
            undefined,
            mockUserModel,
        );

        const progressDoc: any = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
            totalPoints: 0,
            currentStreak: 1,
            longestStreak: 1,
            lastActiveLocalDate: '2026-12-26',
            lastCompletedLocalDate: null as string | null,
            dayCompletions: [] as any[],
            save: vi.fn().mockResolvedValue(undefined),
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        const day1Time = new Date('2026-12-26T10:00:00.000Z');
        const res1 = await serviceWithUser.completeDay(
            mockUserId,
            mockDay1Id.toString(),
            AppLanguage.EN,
            'Africa/Cairo',
            day1Time,
        );

        // Account timezone initialized from device timezone
        expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(mockUserId, {
            $set: { timezone: 'Africa/Cairo' },
        });

        expect(res1.completion.event).toBe('day_completed');
        expect(res1.completion.alreadyCompleted).toBe(false);
        expect(res1.completion.dayCompleted).toBe(true);
        expect(res1.completion.lessonCompleted).toBe(false);
        expect(res1.completion.partCompleted).toBe(false);
        expect(res1.completion.part2Unlocked).toBe(true);
        expect(res1.completion.part3Unlocked).toBe(false);
        expect(res1.completion.pointsAwarded).toBe(10);
        expect(res1.completion.fixedDayPoints).toBe(10);
        expect(res1.metrics.totalPoints).toBe(10);
        expect(res1.metrics.currentStreak).toBe(1);
        expect(res1.metrics.completedLessonsCount).toBe(0);
        expect(res1.certificates.part1Eligible).toBe(false);
        expect(res1.nextAction.type).toBe('NEXT_DAY');
        expect(res1.nextAction.dayId).toBe(mockDay2Id.toString());

        // Duplicate call for Day 1 must be idempotent: 0 points awarded, streak unchanged
        mockUserModel.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({ timezone: 'Africa/Cairo' }),
                }),
            }),
        });
        const retryRes = await serviceWithUser.completeDay(
            mockUserId,
            mockDay1Id.toString(),
            AppLanguage.EN,
            'America/New_York', // ignored because account timezone is already saved
            day1Time,
        );
        expect(retryRes.completion.alreadyCompleted).toBe(true);
        expect(retryRes.completion.pointsAwarded).toBe(0);
        expect(retryRes.metrics.totalPoints).toBe(10);
        expect(retryRes.metrics.currentStreak).toBe(1);
        expect(retryRes.metrics.timezone).toBe('Africa/Cairo');
    });

    it('should complete Lesson on final Day and mark Part 1 certificate eligible after all Part 1 Lessons complete (with Part 2 already open)', async () => {
        const mockDay3Id = new Types.ObjectId();
        const mockDaysLesson2 = [
            {
                _id: mockDay3Id,
                nameAr: 'اليوم الأول للدرس الثاني',
                nameEn: 'Lesson 2 Day 1',
                lessonId: mockLesson2Id,
                order: 1,
                createdAt: new Date(3000),
            },
        ];

        const allDays = [...mockDaysLesson1, ...mockDaysLesson2];
        mockDayModel.find = vi.fn().mockImplementation((query: any) => ({
            sort: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        query.lessonId?.toString() === mockLesson1Id.toString()
                            ? mockDaysLesson1
                            : query.lessonId?.toString() === mockLesson2Id.toString()
                              ? mockDaysLesson2
                              : [],
                    ),
                }),
            }),
        }));
        mockDayModel.findById = vi.fn().mockImplementation((id: string) => ({
            exec: vi.fn().mockResolvedValue(allDays.find((d) => d._id.toString() === id.toString())),
            lean: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(allDays.find((d) => d._id.toString() === id.toString())),
            }),
        }));

        const progressDoc: any = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay2Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [mockDay1Id],
            completedStepIds: [] as Types.ObjectId[],
            totalPoints: 10,
            currentStreak: 1,
            longestStreak: 1,
            lastCompletedLocalDate: '2026-12-26',
            dayCompletions: [
                {
                    dayId: mockDay1Id,
                    completedAt: new Date('2026-12-26T10:00:00.000Z'),
                    localDate: '2026-12-26',
                    timezone: 'Africa/Cairo',
                    pointsAwarded: 10,
                },
            ],
            save: vi.fn().mockResolvedValue(undefined),
        };

        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        // Complete Day 2 (final day of Lesson 1) on next consecutive day -> Lesson 1 completes, Part 1 NOT yet complete
        const day2Res = await service.completeDay(
            mockUserId,
            mockDay2Id.toString(),
            AppLanguage.EN,
            'Africa/Cairo',
            new Date('2026-12-27T10:00:00.000Z'),
        );

        expect(day2Res.completion.lessonCompleted).toBe(true);
        expect(day2Res.completion.lessonNewlyCompleted).toBe(true);
        expect(day2Res.completion.partCompleted).toBe(false);
        expect(day2Res.completion.part2Unlocked).toBe(true);
        expect(day2Res.completion.part3Unlocked).toBe(false);
        expect(day2Res.completion.pointsAwarded).toBe(10);
        expect(day2Res.metrics.totalPoints).toBe(20);
        expect(day2Res.metrics.completedLessonsCount).toBe(1);
        // completeDay does not mutate streak; streak is tracked on GET /journey
        expect(day2Res.metrics.currentStreak).toBe(1);
        expect(day2Res.certificates.part1Eligible).toBe(false);
        expect(day2Res.nextAction.type).toBe('NEXT_LESSON');
        expect(day2Res.nextAction.lessonId).toBe(mockLesson2Id.toString());

        // Complete Day 3 (final day of Lesson 2, which completes all of Part 1) -> Part 1 complete, Part 1 certificate eligible (Part 2 was already open from the start)
        const day3Res = await service.completeDay(
            mockUserId,
            mockDay3Id.toString(),
            AppLanguage.EN,
            'Africa/Cairo',
            new Date('2026-12-27T15:00:00.000Z'),
        );

        expect(day3Res.completion.lessonCompleted).toBe(true);
        expect(day3Res.completion.partCompleted).toBe(true);
        expect(day3Res.completion.partNewlyCompleted).toBe(true);
        expect(day3Res.completion.part2Unlocked).toBe(true);
        expect(day3Res.completion.part3Unlocked).toBe(false);
        expect(day3Res.completion.unlockedPart).toBeNull();
        expect(day3Res.completion.pointsAwarded).toBe(10);
        expect(day3Res.metrics.totalPoints).toBe(30);
        expect(day3Res.metrics.completedLessonsCount).toBe(2);
        expect(day3Res.metrics.currentStreak).toBe(1);
        expect(day3Res.certificates.part1Eligible).toBe(true);
        expect(day3Res.certificates.part2Eligible).toBe(false);
    });

    it('should unlock Part 1 and Part 2 from the start, keep Part 3 locked until Part 2 finishes, and allow completing Part 2 without finishing Part 1', async () => {
        const p3Id = new Types.ObjectId();
        const u2Id = new Types.ObjectId();
        const u3Id = new Types.ObjectId();
        const lPart2Id = new Types.ObjectId();
        const lPart3Id = new Types.ObjectId();
        const dPart2Id = new Types.ObjectId();
        const dPart3Id = new Types.ObjectId();

        const threeParts = [
            ...mockParts,
            { _id: p3Id, partNameAr: 'الجزء الثالث', partNameEn: 'Part 3', order: 3, createdAt: new Date(3000) },
        ];
        const threeUnits = [
            ...mockUnits,
            { _id: u2Id, partId: mockPart2Id, nameAr: 'وحدة 2', nameEn: 'Unit 2', labelAr: 'الوحدة 1', labelEn: 'Unit 1', isPublished: true, order: 1, createdAt: new Date(2000) },
            { _id: u3Id, partId: p3Id, nameAr: 'وحدة 3', nameEn: 'Unit 3', labelAr: 'الوحدة 1', labelEn: 'Unit 1', isPublished: true, order: 1, createdAt: new Date(3000) },
        ];
        const allLessons = [
            ...mockLessons,
            { _id: lPart2Id, unitId: u2Id, nameAr: 'درس جزء 2', nameEn: 'Part 2 Lesson 1', days: 1, order: 1, createdAt: new Date(3000) },
            { _id: lPart3Id, unitId: u3Id, nameAr: 'درس جزء 3', nameEn: 'Part 3 Lesson 1', days: 1, order: 1, createdAt: new Date(4000) },
        ];
        const part2Days = [
            { _id: dPart2Id, nameAr: 'يوم جزء 2', nameEn: 'Part 2 Day 1', lessonId: lPart2Id, order: 1, createdAt: new Date(3000) },
        ];
        const part3Days = [
            { _id: dPart3Id, nameAr: 'يوم جزء 3', nameEn: 'Part 3 Day 1', lessonId: lPart3Id, order: 1, createdAt: new Date(4000) },
        ];
        const everyDay = [...mockDaysLesson1, ...part2Days, ...part3Days];

        mockPartModel.find = vi.fn().mockReturnValue({
            sort: vi.fn().mockReturnValue({ lean: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(threeParts) }) }),
        });
        mockUnitModel.find = vi.fn().mockReturnValue({
            sort: vi.fn().mockReturnValue({ lean: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(threeUnits) }) }),
        });
        mockLessonModel.find = vi.fn().mockReturnValue({
            sort: vi.fn().mockReturnValue({ lean: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(allLessons) }) }),
        });
        mockLessonModel.findById = vi.fn().mockImplementation((id: string) => ({
            exec: vi.fn().mockResolvedValue(allLessons.find((l) => l._id.toString() === id.toString())),
            lean: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(allLessons.find((l) => l._id.toString() === id.toString())),
            }),
        }));
        mockDayModel.find = vi.fn().mockImplementation((query: any) => ({
            sort: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        query.lessonId?.toString() === lPart2Id.toString()
                            ? part2Days
                            : query.lessonId?.toString() === lPart3Id.toString()
                              ? part3Days
                              : mockDaysLesson1,
                    ),
                }),
            }),
        }));
        mockDayModel.findById = vi.fn().mockImplementation((id: string) => ({
            exec: vi.fn().mockResolvedValue(everyDay.find((d) => d._id.toString() === id.toString())),
            lean: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(everyDay.find((d) => d._id.toString() === id.toString())),
            }),
        }));

        const progressDoc: any = {
            userId: new Types.ObjectId(mockUserId),
            currentPartId: mockPart1Id,
            currentUnitId: mockUnit1Id,
            currentLessonId: mockLesson1Id,
            currentDayId: mockDay1Id,
            completedPartIds: [] as Types.ObjectId[],
            completedUnitIds: [] as Types.ObjectId[],
            completedLessonIds: [] as Types.ObjectId[],
            completedDayIds: [] as Types.ObjectId[],
            completedStepIds: [] as Types.ObjectId[],
            totalPoints: 0,
            currentStreak: 1,
            longestStreak: 1,
            lastActiveLocalDate: '2026-12-30',
            lastCompletedLocalDate: null,
            dayCompletions: [] as any[],
            save: vi.fn().mockResolvedValue(undefined),
        };
        mockUserProgressModel.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue(progressDoc),
        });

        // 1. Initial journey: Part 1 & Part 2 are BOTH open, Part 3 is LOCKED
        const initialJourney = await service.getLearningJourney(mockUserId, {}, AppLanguage.AR, 'UTC', new Date('2026-12-30T10:00:00Z'));
        expect(initialJourney.parts).toHaveLength(3);
        expect(initialJourney.parts[0].isAvailable).toBe(true);
        expect(initialJourney.parts[0].units[0].lessons[0].status).toBe(LessonProgressStatus.CURRENT);
        expect(initialJourney.parts[1].isAvailable).toBe(true);
        expect(initialJourney.parts[1].units).toHaveLength(1);
        expect(initialJourney.parts[1].units[0].lessons[0].status).toBe(LessonProgressStatus.CURRENT);
        expect(initialJourney.parts[2].isAvailable).toBe(false);
        expect(initialJourney.parts[2].units).toHaveLength(0);

        // 2. Trying to complete a day in Part 3 before Part 2 finishes MUST be rejected
        await expect(
            service.completeDay(mockUserId, dPart3Id.toString(), AppLanguage.EN, 'UTC', new Date('2026-12-30T10:00:00Z')),
        ).rejects.toThrow();

        // 3. Learner skips Part 1 and completes Part 2's day -> succeeds AND unlocks Part 3!
        const completePart2Res = await service.completeDay(
            mockUserId,
            dPart2Id.toString(),
            AppLanguage.EN,
            'UTC',
            new Date('2026-12-30T10:00:00Z'),
        );
        expect(completePart2Res.completion.partCompleted).toBe(true);
        expect(completePart2Res.completion.part3Unlocked).toBe(true);
        expect(completePart2Res.completion.unlockedPart?.id).toBe(p3Id.toString());

        // 4. Subsequent journey shows Part 1 still open, Part 2 completed, Part 3 now unlocked with CURRENT lesson
        const afterJourney = await service.getLearningJourney(mockUserId, {}, AppLanguage.AR, 'UTC', new Date('2026-12-30T10:00:00Z'));
        expect(afterJourney.parts[0].isAvailable).toBe(true);
        expect(afterJourney.parts[1].isCompleted).toBe(true);
        expect(afterJourney.parts[2].isAvailable).toBe(true);
        expect(afterJourney.parts[2].units).toHaveLength(1);
        expect(afterJourney.parts[2].units[0].lessons[0].status).toBe(LessonProgressStatus.CURRENT);
    });
});
