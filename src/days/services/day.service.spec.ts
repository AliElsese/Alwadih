import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { DayService } from './day.service.js';
import { DayPattern } from '../enums/day-pattern.enum.js';
import { StepService } from '../../steps/services/step.service.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('DayService & DayPattern layout enforcement', () => {
    const lessonId = new Types.ObjectId();
    const dayId = new Types.ObjectId();
    const phaseId = new Types.ObjectId();
    const stepId = new Types.ObjectId();

    let dayModelMock: any;
    let lessonModelMock: any;
    let cleanupServiceMock: any;
    let dayService: DayService;

    beforeEach(() => {
        dayModelMock = {
            create: vi.fn(),
            findOne: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(null),
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
            countDocuments: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(1) }),
        };

        lessonModelMock = {
            exists: vi.fn().mockResolvedValue({ _id: lessonId }),
            findByIdAndUpdate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(null) }),
        };

        cleanupServiceMock = {};

        dayService = new DayService(
            dayModelMock,
            lessonModelMock,
            cleanupServiceMock,
        );
    });

    it('getDayPatterns returns all 8 Part 1 patterns with PATTERN_1 layouts mapped', () => {
        const res = dayService.getDayPatterns(AppLanguage.EN);
        expect(res.count).toBe(8);
        expect(res.patterns[0]).toEqual({
            pattern: DayPattern.PATTERN_1,
            allowedLayouts: [
                StepLayoutType.GRID_5,
                StepLayoutType.LETTER_FORMS_WORD_BUILDER,
                StepLayoutType.GRID_2,
                StepLayoutType.GRID_4,
            ],
        });
        expect(res.patterns[7].pattern).toBe(DayPattern.PATTERN_8);
    });

    it('createDay rejects when toPage < fromPage', async () => {
        await expect(
            dayService.createDay(
                {
                    nameAr: 'اليوم الأول',
                    nameEn: 'Day 1',
                    hintAr: 'تلميح',
                    hintEn: 'Hint',
                    headerTextAr: 'عنوان',
                    headerTextEn: 'Header',
                    purposeAr: 'هدف',
                    purposeEn: 'Purpose',
                    fromPage: 5,
                    toPage: 2,
                    pattern: DayPattern.PATTERN_1,
                    expectedTime: 15,
                    lessonId: lessonId.toString(),
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);
    });

    it('createDay persists purposeAr, purposeEn, fromPage, toPage, pattern and returns allowedLayouts', async () => {
        const createdDoc: any = {
            _id: dayId,
            nameAr: 'اليوم الأول',
            nameEn: 'Day 1',
            hintAr: 'تلميح',
            hintEn: 'Hint',
            headerTextAr: 'عنوان',
            headerTextEn: 'Header',
            purposeAr: 'إتقان النطق',
            purposeEn: 'Master pronunciation',
            fromPage: 1,
            toPage: 3,
            pattern: DayPattern.PATTERN_1,
            expectedTime: 15,
            lessonId,
            order: 1,
            populate: vi.fn().mockResolvedValue(undefined),
        };
        dayModelMock.create.mockResolvedValue(createdDoc);

        const res = await dayService.createDay(
            {
                nameAr: 'اليوم الأول',
                nameEn: 'Day 1',
                hintAr: 'تلميح',
                hintEn: 'Hint',
                headerTextAr: 'عنوان',
                headerTextEn: 'Header',
                purposeAr: 'إتقان النطق',
                purposeEn: 'Master pronunciation',
                fromPage: 1,
                toPage: 3,
                pattern: DayPattern.PATTERN_1,
                expectedTime: 15,
                lessonId: lessonId.toString(),
                order: 1,
            },
            AppLanguage.EN,
        );

        expect(res.day.purposeAr).toBe('إتقان النطق');
        expect(res.day.purposeEn).toBe('Master pronunciation');
        expect(res.day.fromPage).toBe(1);
        expect(res.day.toPage).toBe(3);
        expect(res.day.pattern).toBe(DayPattern.PATTERN_1);
        expect(res.day.allowedLayouts).toEqual([
            StepLayoutType.GRID_5,
            StepLayoutType.LETTER_FORMS_WORD_BUILDER,
            StepLayoutType.GRID_2,
            StepLayoutType.GRID_4,
        ]);
    });

    it('StepService.createStep rejects layouts not allowed by the parent Day pattern and allows valid ones', async () => {
        const stepModelMock: any = {
            create: vi.fn().mockResolvedValue({
                _id: stepId,
                descriptionAr: 'وصف',
                descriptionEn: 'Desc',
                type: 'learning',
                layoutType: StepLayoutType.GRID_4,
                data: { items: [{ text: 'بِ', audioUrl: 'https://example.com/a.mp3' }] },
                phaseId,
                order: 1,
                populate: vi.fn().mockResolvedValue(undefined),
            }),
            findOne: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
        };

        const phaseModelMock: any = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({ _id: phaseId, dayId }),
                    }),
                }),
            }),
        };

        const stepDayModelMock: any = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({ _id: dayId, pattern: DayPattern.PATTERN_1 }),
                    }),
                }),
            }),
        };

        const stepService = new StepService(stepModelMock, phaseModelMock, stepDayModelMock, {} as never);

        // SENTENCE-LIST is NOT allowed in PATTERN_1
        await expect(
            stepService.createStep(
                {
                    descriptionAr: 'وصف',
                    descriptionEn: 'Desc',
                    type: 'learning',
                    layoutType: StepLayoutType.SENTENCE_LIST,
                    data: { sentences: [] },
                    phaseId: phaseId.toString(),
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);

        // GRID-4 IS allowed in PATTERN_1
        const validRes = await stepService.createStep(
            {
                descriptionAr: 'وصف',
                descriptionEn: 'Desc',
                type: 'learning',
                layoutType: StepLayoutType.GRID_4,
                data: { items: [{ text: 'بِ', audioUrl: 'https://example.com/a.mp3' }] },
                phaseId: phaseId.toString(),
                order: 1,
            },
            AppLanguage.EN,
        );
        expect(validRes.step.layoutType).toBe(StepLayoutType.GRID_4);
    });
});
