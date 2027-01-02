import { describe, it, expect, vi, beforeEach } from 'vitest';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { DayService } from './day.service.js';
import { DayPattern } from '../enums/day-pattern.enum.js';
import { PhaseType } from '../enums/phase-type.enum.js';
import { dayContentPatternExamples } from '../examples/day-content.examples.js';
import { StepService } from '../../steps/services/step.service.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('DayService & Day/Step integration', () => {
    const lessonId = new Types.ObjectId();
    const dayId = new Types.ObjectId();
    const stepId = new Types.ObjectId();

    let dayModelMock: any;
    let lessonModelMock: any;
    let stepModelForDayMock: any;
    let partModelMock: any;
    let unitModelMock: any;
    let cleanupServiceMock: any;
    let r2StorageMock: any;
    let dayService: DayService;

    beforeEach(() => {
        dayModelMock = {
            create: vi.fn(),
            findById: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_1,
                        dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                    }),
                }),
            }),
            findOne: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(null),
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
                sort: vi.fn().mockReturnValue({
                    select: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue(null),
                        }),
                    }),
                }),
            }),
            countDocuments: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(1) }),
        };

        lessonModelMock = {
            exists: vi.fn().mockResolvedValue({ _id: lessonId }),
            findByIdAndUpdate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(null) }),
        };

        stepModelForDayMock = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([]),
                    }),
                }),
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([]),
                    }),
                }),
            }),
            exists: vi.fn().mockResolvedValue(null),
            bulkWrite: vi.fn().mockResolvedValue({}),
            insertMany: vi.fn().mockImplementation((docs: any[]) =>
                Promise.resolve(docs.map((d, idx) => ({ _id: new Types.ObjectId(), ...d, order: d.order ?? idx + 1 }))),
            ),
        };

        cleanupServiceMock = {
            deleteFromStep: vi.fn().mockResolvedValue(undefined),
        };

        r2StorageMock = {
            validateAudioFile: vi.fn().mockReturnValue({ ext: '.mp3', mimeType: 'audio/mpeg' }),
            uploadAudio: vi.fn().mockImplementation((file: any, folder: string) =>
                Promise.resolve({
                    key: `audio/${folder}/${file.originalname}`,
                    audioUrl: `https://media.alwadih.org/audio/${folder}/${file.originalname}`,
                    audio: {
                        url: `https://media.alwadih.org/audio/${folder}/${file.originalname}`,
                        name: file.originalname,
                        duration: 1.75,
                    },
                }),
            ),
            deleteAudio: vi.fn().mockResolvedValue({ key: 'deleted' }),
        };

        partModelMock = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
        };

        unitModelMock = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([]),
                    }),
                }),
            }),
        };

        dayService = new DayService(
            dayModelMock,
            lessonModelMock,
            stepModelForDayMock,
            cleanupServiceMock,
            r2StorageMock,
            undefined,
            partModelMock,
            unitModelMock,
        );
    });

    it('getDayPatterns returns all 18 patterns with their layouts and sampleData', async () => {
        const res = await dayService.getDayPatterns(AppLanguage.EN);
        expect(res.count).toBe(18);
        expect(res.patterns[0].pattern).toBe(DayPattern.PATTERN_1);
        expect(res.patterns[0].defaultPhases).toEqual([PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING]);
        expect(res.patterns[0].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[0].allowedBlockLayouts).toEqual([
            StepLayoutType.GRID_5,
            StepLayoutType.LETTER_FORMS_WORD_BUILDER,
            StepLayoutType.GRID_2,
            StepLayoutType.GRID_4,
            StepLayoutType.BANNER,
        ]);
        expect(res.patterns[0].layouts).toHaveLength(1);
        expect(res.patterns[0].blockLayouts).toHaveLength(5);

        expect(res.patterns[1].pattern).toBe(DayPattern.PATTERN_2);
        expect(res.patterns[1].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[1].blockLayouts).toHaveLength(7);

        expect(res.patterns[2].pattern).toBe(DayPattern.PATTERN_3);
        expect(res.patterns[2].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[2].allowedBlockLayouts).toEqual([
            StepLayoutType.RULE_CARD,
            StepLayoutType.NUMBERED_NOTES,
            StepLayoutType.BANNER,
            StepLayoutType.TRANSFORM_TABLE,
            StepLayoutType.NOTEBOOK_PAIRS,
            StepLayoutType.PARTS_TO_WORD,
        ]);
        expect(res.patterns[2].blockLayouts).toHaveLength(6);

        expect(res.patterns[3].pattern).toBe(DayPattern.PATTERN_4);
        expect(res.patterns[3].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[3].allowedBlockLayouts).toEqual([
            StepLayoutType.RULE_CARD,
            StepLayoutType.BANNER,
            StepLayoutType.NOTEBOOK_PAIRS,
            StepLayoutType.TRANSFORM_TABLE,
            StepLayoutType.QURAN_EXAMPLES,
        ]);
        expect(res.patterns[3].blockLayouts).toHaveLength(5);

        expect(res.patterns[4].pattern).toBe(DayPattern.PATTERN_5);
        expect(res.patterns[4].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[4].allowedBlockLayouts).toEqual([
            StepLayoutType.NUMBERED_NOTES,
            StepLayoutType.GRID_3,
            StepLayoutType.GRID_2,
            StepLayoutType.BANNER,
        ]);
        expect(res.patterns[4].blockLayouts).toHaveLength(4);

        expect(res.patterns[5].pattern).toBe(DayPattern.PATTERN_6);
        expect(res.patterns[5].defaultPhases).toEqual([PhaseType.TRAINING]);
        expect(res.patterns[5].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[5].allowedBlockLayouts).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.QURAN_EXAMPLES,
        ]);
        expect(res.patterns[5].blockLayouts).toHaveLength(2);

        expect(res.patterns[6].pattern).toBe(DayPattern.PATTERN_7);
        expect(res.patterns[6].allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.patterns[6].allowedBlockLayouts).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.QURAN_EXAMPLES,
            StepLayoutType.GRID_4,
            StepLayoutType.NOTE_COLUMNS,
        ]);
        expect(res.patterns[6].blockLayouts).toHaveLength(4);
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
                    dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES],
                    lessonId: lessonId.toString(),
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);
    });

    it('createDay defaults expectedTime to 15 and persists dayPhases, pattern, and page range', async () => {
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
            dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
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
                dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                lessonId: lessonId.toString(),
                order: 1,
            },
            AppLanguage.EN,
        );

        expect(dayModelMock.create.mock.calls[0][0].expectedTime).toBe(15);
        expect(res.day.expectedTime).toBe(15);
        expect(res.day.dayPhases).toEqual([PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING]);
        expect(res.day.pattern).toBe(DayPattern.PATTERN_1);
        expect(res.day.allowedLayouts).toEqual([StepLayoutType.BLOCKS]);
        expect(res.day.allowedBlockLayouts).toEqual([
            StepLayoutType.GRID_5,
            StepLayoutType.LETTER_FORMS_WORD_BUILDER,
            StepLayoutType.GRID_2,
            StepLayoutType.GRID_4,
            StepLayoutType.BANNER,
        ]);
    });

    it('StepService.createStep validates phaseType against Day.dayPhases and links directly to dayId', async () => {
        const stepModelMock: any = {
            create: vi.fn().mockResolvedValue({
                _id: stepId,
                layoutType: StepLayoutType.BLOCKS,
                data: {
                    blocks: [
                        {
                            layoutType: StepLayoutType.GRID_4,
                            data: { items: [{ text: 'بِ', audioUrl: 'https://example.com/a.mp3' }] },
                        },
                    ],
                },
                dayId,
                phaseType: PhaseType.LEARNING,
                order: 1,
                populate: vi.fn().mockResolvedValue(undefined),
            }),
            findOne: vi.fn().mockReturnValue({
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
        };

        const stepDayModelMock: any = {
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue({
                            _id: dayId,
                            pattern: DayPattern.PATTERN_1,
                            dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES],
                        }),
                    }),
                }),
            }),
        };

        const stepService = new StepService(stepModelMock, stepDayModelMock, {} as never);

        // TRAINING is NOT enabled in this day's dayPhases
        await expect(
            stepService.createStep(
                {
                    layoutType: StepLayoutType.GRID_4,
                    data: { items: [{ text: 'بِ', audioUrl: 'https://example.com/a.mp3' }] },
                    dayId: dayId.toString(),
                    phaseType: PhaseType.TRAINING,
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);

        // RULE-CARD is NOT allowed for PATTERN_1
        await expect(
            stepService.createStep(
                {
                    layoutType: StepLayoutType.RULE_CARD,
                    data: { title: 'القاعدة' },
                    dayId: dayId.toString(),
                    phaseType: PhaseType.LEARNING,
                    order: 1,
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);

        // BLOCKS containing any valid inner layout (e.g. RULE-CARD on PATTERN_1) IS allowed as long as data is valid
        const customBlockRes = await stepService.createStep(
            {
                layoutType: StepLayoutType.BLOCKS,
                data: {
                    blocks: [
                        {
                            layoutType: StepLayoutType.RULE_CARD,
                            data: { tag: 'القاعدة', term: 'المد', definition: 'تعريف', letters: [{ text: 'ا' }] },
                        },
                    ],
                },
                dayId: dayId.toString(),
                phaseType: PhaseType.LEARNING,
                order: 1,
            },
            AppLanguage.EN,
        );
        expect(customBlockRes.step.dayId).toBe(dayId.toString());

        // LEARNING IS enabled and BLOCKS with GRID-4 IS allowed for PATTERN_1
        const validRes = await stepService.createStep(
            {
                layoutType: StepLayoutType.BLOCKS,
                data: {
                    blocks: [
                        {
                            layoutType: StepLayoutType.GRID_4,
                            data: { items: [{ text: 'بِ', audioUrl: 'https://example.com/a.mp3' }] },
                        },
                    ],
                },
                dayId: dayId.toString(),
                phaseType: PhaseType.LEARNING,
                order: 1,
            },
            AppLanguage.EN,
        );
        expect(validRes.step.dayId).toBe(dayId.toString());
        expect(validRes.step.phaseType).toBe(PhaseType.LEARNING);
    });

    it('createDayContent bulk-inserts valid steps, shifts colliding orders, and warns on out-of-sequence gaps', async () => {
        const res = await dayService.createDayContent(
            dayId.toString(),
            {
                steps: [
                    {
                        phaseType: PhaseType.LEARNING,
                        layoutType: StepLayoutType.BLOCKS,
                        order: 1,
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.BANNER,
                                    data: { descriptionAr: 'قاعدة الكسر', descriptionEn: 'Kasrah Rule', type: 'letters_grid' },
                                },
                                {
                                    layoutType: StepLayoutType.GRID_5,
                                    data: { title: 'قاعدة الكسر', items: [{ text: 'إِ', audioUrl: 'asset:a.mp3' }] },
                                },
                            ],
                        },
                    },
                    {
                        phaseType: PhaseType.TRAINING,
                        layoutType: StepLayoutType.BLOCKS,
                        order: 2,
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.GRID_4,
                                    data: { title: 'تدريب', items: [{ text: 'إِخَ', audioUrl: 'asset:a.mp3' }] },
                                },
                            ],
                        },
                    },
                ],
            },
            AppLanguage.EN,
        );

        expect(res.count).toBe(2);
        expect(res.steps[0].order).toBe(1);
        expect(res.steps[1].order).toBe(2);
        expect(((res.steps[0].data as any).blocks[1].data.items[0]).audio).toEqual({
            url: 'asset:a.mp3',
            name: 'asset:a.mp3',
            duration: null,
        });

        // Duplicate order inside the same payload throws ConflictException
        await expect(
            dayService.createDayContent(
                dayId.toString(),
                {
                    steps: [
                        {
                            phaseType: PhaseType.LEARNING,
                            order: 1,
                            data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO' } }] },
                        },
                        {
                            phaseType: PhaseType.TRAINING,
                            order: 1,
                            data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO' } }] },
                        },
                    ],
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(ConflictException);

        // Explicit non-duplicate order (even with gap) succeeds directly without confirmOrder
        const explicitGapRes = await dayService.createDayContent(
            dayId.toString(),
            {
                steps: [
                    {
                        phaseType: PhaseType.LEARNING,
                        order: 5,
                        data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO' } }] },
                    },
                ],
            },
            AppLanguage.EN,
        );
        expect(explicitGapRes.steps[0].order).toBe(5);

        // Any valid inner block layout (e.g. RULE-CARD on PATTERN_1) is accepted when its data is valid
        const customLayoutRes = await dayService.createDayContent(
            dayId.toString(),
            {
                steps: [
                    {
                        phaseType: PhaseType.LEARNING,
                        order: 1,
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.RULE_CARD,
                                    data: { tag: 'القاعدة', term: 'المد', definition: 'تعريف', letters: [{ text: 'ا' }] },
                                },
                            ],
                        },
                    },
                ],
            },
            AppLanguage.EN,
        );
        expect(customLayoutRes.count).toBe(1);

        // Invalid inner block data (empty GRID-5 items) must throw BadRequestException
        await expect(
            dayService.createDayContent(
                dayId.toString(),
                {
                    steps: [
                        {
                            phaseType: PhaseType.LEARNING,
                            order: 1,
                            data: {
                                blocks: [
                                    {
                                        layoutType: StepLayoutType.GRID_5,
                                        data: { title: 'قاعدة الكسر', items: [] },
                                    },
                                ],
                            },
                        },
                    ],
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);
    });

    it('dayContentPatternExamples has valid createDayContent payloads for all 7 patterns', async () => {
        const allPatterns = Object.values(DayPattern);
        expect(Object.keys(dayContentPatternExamples)).toEqual(allPatterns);

        for (const pattern of allPatterns) {
            dayModelMock.findById.mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern,
                        dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                    }),
                }),
            });

            const payload = dayContentPatternExamples[pattern].value;
            const res = await dayService.createDayContent(dayId.toString(), payload, AppLanguage.EN);
            expect(res.count).toBe(payload.steps.length);
            expect(res.steps).toHaveLength(payload.steps.length);
        }
    });

    it('getDayContentTemplate returns ordered phases, steps, and block layouts for PATTERN_1 and empty array for unconfigured patterns', async () => {
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_1,
                    }),
                }),
            }),
        });

        const res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(res.dayId).toBe(dayId.toString());
        expect(res.pattern).toBe(DayPattern.PATTERN_1);
        expect(res.totalSteps).toBe(5);
        expect(res.phases).toHaveLength(3);
        expect(res.phases[0]).toMatchObject({
            order: 1,
            phaseType: PhaseType.LEARNING,
            stepsCount: 1,
        });
        expect(res.phases[0].steps[0].blocks).toMatchObject([
            { order: 1, layoutType: StepLayoutType.BANNER, data: { descriptionAr: '', descriptionEn: '' } },
            { order: 2, layoutType: StepLayoutType.GRID_5, data: { items: [{ text: '', audioUrl: '' }] } },
        ]);
        expect(res.phases[1]).toMatchObject({
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            hasContent: false,
            stepsCount: 1,
        });
        expect(res.phases[1].steps[0].blocks).toMatchObject([
            { order: 1, layoutType: StepLayoutType.BANNER, data: { descriptionAr: '' } },
            { order: 2, layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER, data: { title: '' } },
        ]);
        expect(res.phases[2]).toMatchObject({
            order: 3,
            phaseType: PhaseType.TRAINING,
            stepsCount: 3,
        });
        expect(res.phases[2].steps.map((s) => s.order)).toEqual([3, 4, 5]);
        expect(res.phases[2].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.GRID_2,
        ]);
        expect(res.phases[2].steps[1].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.GRID_4,
        ]);
        expect(res.phases[2].steps[2].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.GRID_4,
        ]);

        // PATTERN_2 returns 2 phases (LEARNING: 1 step, EXAMPLES: 2 tabbed steps)
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_2,
                    }),
                }),
            }),
        });
        const p2Res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(p2Res.totalSteps).toBe(3);
        expect(p2Res.phases).toHaveLength(2);
        expect(p2Res.phases[0].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.RULE_CARD,
            StepLayoutType.NUMBERED_NOTES,
            StepLayoutType.GRID_3,
            StepLayoutType.BANNER,
            StepLayoutType.TRANSFORM_TABLE,
        ]);
        expect(p2Res.phases[1].stepsCount).toBe(2);
        expect(p2Res.phases[1].steps[0].hasTab).toBe(true);
        expect(p2Res.phases[1].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.PARTS_TO_WORD,
        ]);
        expect(p2Res.phases[1].steps[1].hasTab).toBe(true);
        expect(p2Res.phases[1].steps[1].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.QURAN_EXAMPLES,
        ]);

        // PATTERN_3 returns 2 phases (LEARNING: 2 steps, EXAMPLES: 1 step)
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_3,
                    }),
                }),
            }),
        });
        const p3Res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(p3Res.totalSteps).toBe(3);
        expect(p3Res.phases).toHaveLength(2);
        expect(p3Res.phases[0].stepsCount).toBe(2);
        expect(p3Res.phases[0].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.RULE_CARD,
            StepLayoutType.NUMBERED_NOTES,
            StepLayoutType.BANNER,
            StepLayoutType.TRANSFORM_TABLE,
        ]);
        expect(p3Res.phases[0].steps[1].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.NOTEBOOK_PAIRS,
        ]);
        expect(p3Res.phases[1].stepsCount).toBe(1);
        expect(p3Res.phases[1].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.PARTS_TO_WORD,
        ]);

        // PATTERN_4 returns 2 phases (LEARNING: 1 step with 5 blocks, EXAMPLES: 2 tabbed steps)
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_4,
                    }),
                }),
            }),
        });
        const p4Res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(p4Res.totalSteps).toBe(3);
        expect(p4Res.phases).toHaveLength(2);
        expect(p4Res.phases[0].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.RULE_CARD,
            StepLayoutType.BANNER,
            StepLayoutType.NOTEBOOK_PAIRS,
            StepLayoutType.BANNER,
            StepLayoutType.TRANSFORM_TABLE,
        ]);
        expect(p4Res.phases[1].stepsCount).toBe(2);
        expect(p4Res.phases[1].steps[0].hasTab).toBe(true);
        expect(p4Res.phases[1].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.TRANSFORM_TABLE,
            StepLayoutType.TRANSFORM_TABLE,
        ]);
        expect(p4Res.phases[1].steps[1].hasTab).toBe(true);
        expect(p4Res.phases[1].steps[1].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.QURAN_EXAMPLES,
            StepLayoutType.TRANSFORM_TABLE,
        ]);

        // PATTERN_5 returns 2 phases (LEARNING: NUMBERED-NOTES, EXAMPLES: BANNER + GRID-3 + GRID-3 + GRID-2)
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_5,
                    }),
                }),
            }),
        });
        const p5Res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(p5Res.totalSteps).toBe(2);
        expect(p5Res.phases).toHaveLength(2);
        expect(p5Res.phases[0].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.NUMBERED_NOTES,
        ]);
        expect(p5Res.phases[1].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.GRID_3,
            StepLayoutType.GRID_3,
            StepLayoutType.GRID_2,
        ]);

        // PATTERN_6 returns 1 phase (TRAINING: BANNER + QURAN-EXAMPLES)
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_6,
                    }),
                }),
            }),
        });
        const p6Res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(p6Res.totalSteps).toBe(1);
        expect(p6Res.phases).toHaveLength(1);
        expect(p6Res.phases[0].phaseType).toBe(PhaseType.TRAINING);
        expect(p6Res.phases[0].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.QURAN_EXAMPLES,
        ]);

        // PATTERN_7 returns 2 phases (LEARNING: NOTE-COLUMNS + GRID-4, EXAMPLES: BANNER + QURAN-EXAMPLES)
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_7,
                    }),
                }),
            }),
        });
        const p7Res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(p7Res.hasContent).toBe(false);
        expect(p7Res.totalSteps).toBe(2);
        expect(p7Res.phases).toHaveLength(2);
        expect(p7Res.phases[0].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.NOTE_COLUMNS,
            StepLayoutType.GRID_4,
        ]);
        expect(p7Res.phases[1].steps[0].blocks.map((b) => b.layoutType)).toEqual([
            StepLayoutType.BANNER,
            StepLayoutType.QURAN_EXAMPLES,
        ]);
    });

    it('getDayContentTemplate returns saved DB content grouped by phase with hasContent=true when steps exist', async () => {
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_2,
                    }),
                }),
            }),
        });

        const savedStep1Id = new Types.ObjectId();
        const savedStep2Id = new Types.ObjectId();
        stepModelForDayMock.find.mockReturnValue({
            sort: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue([
                        {
                            _id: savedStep1Id,
                            dayId,
                            phaseType: PhaseType.LEARNING,
                            layoutType: StepLayoutType.BLOCKS,
                            order: 1,
                            data: {
                                blocks: [
                                    {
                                        layoutType: StepLayoutType.BANNER,
                                        data: { type: 'SOUND', descriptionAr: 'استمع' },
                                    },
                                ],
                            },
                        },
                        {
                            _id: savedStep2Id,
                            dayId,
                            phaseType: PhaseType.EXAMPLES,
                            tabNameAr: 'الكلمات',
                            tabNameEn: 'Words',
                            layoutType: StepLayoutType.BLOCKS,
                            order: 2,
                            data: {
                                blocks: [
                                    {
                                        layoutType: StepLayoutType.BANNER,
                                        data: { type: 'INFO', descriptionAr: 'اقرأ' },
                                    },
                                ],
                            },
                        },
                    ]),
                }),
            }),
        });

        const res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(res.hasContent).toBe(true);
        expect(res.totalSteps).toBe(2);
        expect(res.phases).toHaveLength(2);
        expect(res.phases[0]).toMatchObject({ order: 1, phaseType: PhaseType.LEARNING, stepsCount: 1 });
        expect((res.phases[0].steps[0] as any).id).toBe(savedStep1Id.toString());
        expect((res.phases[0].steps[0] as any).blocks[0]).toEqual({
            order: 1,
            layoutType: StepLayoutType.BANNER,
            data: { type: 'SOUND', descriptionAr: 'استمع' },
        });
        expect(res.phases[1]).toMatchObject({ order: 2, phaseType: PhaseType.EXAMPLES, stepsCount: 1 });
        expect((res.phases[1].steps[0] as any).tabNameAr).toBe('الكلمات');
        expect((res.phases[1].steps[0] as any).tabNameEn).toBe('Words');
    });

    it('getDayContentTemplate filters by optional phaseType query for both default template and saved DB steps', async () => {
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_1,
                    }),
                }),
            }),
        });

        // Default template filtered to TRAINING only (3 steps instead of 5)
        const trainingOnly = await dayService.getDayContentTemplate(
            dayId.toString(),
            { phaseType: PhaseType.TRAINING },
            AppLanguage.EN,
        );
        expect(stepModelForDayMock.find).toHaveBeenCalledWith({
            dayId,
            phaseType: PhaseType.TRAINING,
        });
        expect(trainingOnly.hasContent).toBe(false);
        expect(trainingOnly.totalSteps).toBe(3);
        expect(trainingOnly.phases).toHaveLength(1);
        expect(trainingOnly.phases[0].phaseType).toBe(PhaseType.TRAINING);
        expect(trainingOnly.phases[0].stepsCount).toBe(3);
    });

    it('getAllDays returns populated partId object (matching GET /units) alongside lesson details', async () => {
        const partId = new Types.ObjectId();
        const unitId = new Types.ObjectId();
        dayModelMock.find = vi.fn().mockReturnValue({
            sort: vi.fn().mockReturnValue({
                populate: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                        {
                            _id: dayId,
                            nameAr: 'اليوم الأول',
                            nameEn: 'Day 1',
                            hintAr: 'تلميح',
                            hintEn: 'Hint',
                            headerTextAr: 'عنوان',
                            headerTextEn: 'Header',
                            purposeAr: 'هدف',
                            purposeEn: 'Purpose',
                            fromPage: 1,
                            toPage: 2,
                            pattern: DayPattern.PATTERN_1,
                            dayPhases: [PhaseType.LEARNING],
                            expectedTime: 15,
                            isPublished: true,
                            order: 1,
                            lessonId: {
                                _id: lessonId,
                                nameAr: 'قاعدة الفتح',
                                nameEn: 'Al-Fath Rule',
                                days: 7,
                                order: 1,
                                unitId: {
                                    _id: unitId,
                                    nameAr: 'الحركات',
                                    nameEn: 'Vowels',
                                    order: 1,
                                    partId: {
                                        _id: partId,
                                        partNameAr: 'الجزء الأول',
                                        partNameEn: 'Part 1',
                                        order: 1,
                                    },
                                },
                            },
                        },
                    ]),
                    }),
                }),
            }),
        });

        const res = await dayService.getAllDays({}, AppLanguage.EN);
        expect(res.count).toBe(1);
        expect(res.days[0].unit).toEqual({
            id: unitId.toString(),
            nameAr: 'الحركات',
            nameEn: 'Vowels',
        });
        expect(res.days[0].partId).toEqual({
            id: partId.toString(),
            partNameAr: 'الجزء الأول',
            partNameEn: 'Part 1',
            order: 1,
        });
        expect(res.days[0].lesson).toEqual({
            id: lessonId.toString(),
            nameAr: 'قاعدة الفتح',
            nameEn: 'Al-Fath Rule',
            days: 7,
            unitId: unitId.toString(),
        });
    });

    it('getDayContentTemplate appends extra dayPhases not in pattern defaults as empty phases with order', async () => {
        dayModelMock.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        pattern: DayPattern.PATTERN_2,
                        dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                    }),
                }),
            }),
        });

        const res = await dayService.getDayContentTemplate(dayId.toString(), {}, AppLanguage.EN);
        expect(res.hasContent).toBe(false);
        expect(res.totalSteps).toBe(3);
        expect(res.phases).toHaveLength(3);
        expect(res.phases[2]).toEqual({
            order: 3,
            phaseType: PhaseType.TRAINING,
            hasContent: false,
            stepsCount: 0,
            steps: [],
        });

        const trainingFiltered = await dayService.getDayContentTemplate(
            dayId.toString(),
            { phaseType: PhaseType.TRAINING },
            AppLanguage.EN,
        );
        expect(trainingFiltered.totalSteps).toBe(0);
        expect(trainingFiltered.hasContent).toBe(false);
        expect(trainingFiltered.dayHasContent).toBe(false);
        expect(trainingFiltered.phases).toEqual([
            {
                order: 3,
                phaseType: PhaseType.TRAINING,
                hasContent: false,
                stepsCount: 0,
                steps: [],
            },
        ]);

        // When another phase on the day has saved steps, dayHasContent is true even if filtered phase hasContent is false
        stepModelForDayMock.exists.mockResolvedValueOnce({ _id: new Types.ObjectId() });
        const partialRes = await dayService.getDayContentTemplate(
            dayId.toString(),
            { phaseType: PhaseType.TRAINING },
            AppLanguage.EN,
        );
        expect(partialRes.hasContent).toBe(false);
        expect(partialRes.dayHasContent).toBe(true);
    });

    it('updateDayContent atomically updates existing steps, inserts new steps, and deletes omitted steps', async () => {
        const existingStep1Id = new Types.ObjectId();
        const existingStep2Id = new Types.ObjectId();
        const newStepId = new Types.ObjectId();

        stepModelForDayMock.find
            .mockReturnValueOnce({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            { _id: existingStep1Id, order: 1 },
                            { _id: existingStep2Id, order: 2 },
                        ]),
                    }),
                }),
            })
            .mockReturnValueOnce({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            {
                                _id: existingStep1Id,
                                phaseType: PhaseType.LEARNING,
                                layoutType: StepLayoutType.BLOCKS,
                                order: 1,
                                data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO', variant: 'DESCRIPTION_ONLY', descriptionAr: 'محدث' } }] },
                            },
                            {
                                _id: newStepId,
                                phaseType: PhaseType.EXAMPLES,
                                layoutType: StepLayoutType.BLOCKS,
                                order: 2,
                                data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO', variant: 'MESSAGE_ONLY', messageAr: 'جديد' } }] },
                            },
                        ]),
                    }),
                }),
            });

        const res = await dayService.updateDayContent(
            dayId.toString(),
            {
                steps: [
                    {
                        id: existingStep1Id.toString(),
                        phaseType: PhaseType.LEARNING,
                        order: 1,
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.BANNER,
                                    data: { type: 'INFO', variant: 'DESCRIPTION_ONLY', descriptionAr: 'محدث' },
                                },
                            ],
                        },
                    },
                    {
                        phaseType: PhaseType.EXAMPLES,
                        order: 2,
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.BANNER,
                                    data: { type: 'INFO', variant: 'MESSAGE_ONLY', messageAr: 'جديد' },
                                },
                            ],
                        },
                    },
                ],
            },
            AppLanguage.EN,
        );

        expect(cleanupServiceMock.deleteFromStep).toHaveBeenCalledTimes(1);
        expect(cleanupServiceMock.deleteFromStep).toHaveBeenCalledWith(existingStep2Id);
        expect(stepModelForDayMock.bulkWrite).toHaveBeenCalledTimes(2);
        expect(stepModelForDayMock.insertMany).toHaveBeenCalledTimes(1);
        expect(res.count).toBe(2);
        expect(res.deletedCount).toBe(1);
    });

    it('createDayContent resolves inline file:<fieldName> audio placeholders via R2, validates missing files, and rolls back on DB failure', async () => {
        const files = [
            { fieldname: 'audio_0', originalname: 'banner.mp3', mimetype: 'audio/mpeg', size: 500, buffer: Buffer.from('a') },
            { fieldname: 'audio_1', originalname: 'alef.mp3', mimetype: 'audio/mpeg', size: 600, buffer: Buffer.from('b') },
        ];

        const res = await dayService.createDayContent(
            dayId.toString(),
            {
                steps: [
                    {
                        phaseType: PhaseType.LEARNING,
                        order: 1,
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.BANNER,
                                    data: { type: 'SOUND', variant: 'SOUND_ONLY', audioUrl: 'file:audio_0' },
                                },
                                {
                                    layoutType: StepLayoutType.GRID_5,
                                    data: { items: [{ text: 'إِ', audioUrl: 'file:audio_1' }] },
                                },
                            ],
                        },
                    },
                ],
            },
            AppLanguage.EN,
            files,
        );

        expect(r2StorageMock.validateAudioFile).toHaveBeenCalledTimes(2);
        expect(r2StorageMock.uploadAudio).toHaveBeenCalledTimes(2);
        const blocks = (res.steps[0].data as any).blocks;
        expect(blocks[0].data.audioUrl).toBe('https://media.alwadih.org/audio/general/banner.mp3');
        expect(blocks[0].data.audio).toEqual({
            url: 'https://media.alwadih.org/audio/general/banner.mp3',
            name: 'banner.mp3',
            duration: 1.75,
        });
        expect(blocks[1].data.items[0].audioUrl).toBe('https://media.alwadih.org/audio/letters/alef.mp3');
        expect(blocks[1].data.items[0].audio).toEqual({
            url: 'https://media.alwadih.org/audio/letters/alef.mp3',
            name: 'alef.mp3',
            duration: 1.75,
        });

        // Missing file for placeholder fails before uploading anything
        r2StorageMock.uploadAudio.mockClear();
        await expect(
            dayService.createDayContent(
                dayId.toString(),
                {
                    steps: [
                        {
                            phaseType: PhaseType.LEARNING,
                            order: 1,
                            data: {
                                blocks: [
                                    {
                                        layoutType: StepLayoutType.BANNER,
                                        data: { type: 'SOUND', variant: 'SOUND_ONLY', audioUrl: 'file:missing_audio' },
                                    },
                                ],
                            },
                        },
                    ],
                },
                AppLanguage.EN,
                [],
            ),
        ).rejects.toThrow(/Missing uploaded audio file/);
        expect(r2StorageMock.uploadAudio).not.toHaveBeenCalled();

        // Rollback R2 uploads if MongoDB insertMany fails
        stepModelForDayMock.insertMany.mockRejectedValueOnce(new Error('DB write error'));
        await expect(
            dayService.createDayContent(
                dayId.toString(),
                {
                    steps: [
                        {
                            phaseType: PhaseType.LEARNING,
                            order: 1,
                            data: {
                                blocks: [
                                    {
                                        layoutType: StepLayoutType.BANNER,
                                        data: { type: 'SOUND', variant: 'SOUND_ONLY', audioUrl: 'file:audio_0' },
                                    },
                                ],
                            },
                        },
                    ],
                },
                AppLanguage.EN,
                files,
            ),
        ).rejects.toThrow('DB write error');
        expect(r2StorageMock.deleteAudio).toHaveBeenCalledWith({ key: 'audio/general/banner.mp3' }, AppLanguage.EN);
    });

    it('createDayPhaseContent appends steps for a single phase as draft (isPublished=false) and publishDayContent flips isPublished=true', async () => {
        dayModelMock.findByIdAndUpdate = vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                        isPublished: false,
                    }),
                }),
            }),
        });
        dayModelMock.updateOne = vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) });

        // First call to StepModel.find (inside createDayContent) -> [], second call (allDaySteps summary) -> [{ phaseType: LEARNING }]
        stepModelForDayMock.find = vi
            .fn()
            .mockReturnValueOnce({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([]),
                    }),
                }),
            })
            .mockReturnValueOnce({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([{ phaseType: PhaseType.LEARNING }]),
                    }),
                }),
            })
            .mockReturnValueOnce({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            { phaseType: PhaseType.LEARNING },
                            { phaseType: PhaseType.EXAMPLES },
                        ]),
                    }),
                }),
            });

        const phaseRes = await dayService.createDayPhaseContent(
            dayId.toString(),
            PhaseType.LEARNING,
            {
                steps: [
                    {
                        data: {
                            blocks: [
                                {
                                    layoutType: StepLayoutType.BANNER,
                                    data: { variant: 'DESCRIPTION_ONLY', descriptionAr: 'شرح القاعدة' },
                                },
                            ],
                        },
                    },
                ],
            },
            AppLanguage.EN,
        );

        expect(phaseRes.isPublished).toBe(false);
        expect(phaseRes.phaseType).toBe(PhaseType.LEARNING);
        expect(phaseRes.savedPhases).toEqual([PhaseType.LEARNING]);
        expect(phaseRes.remainingPhases).toEqual([PhaseType.EXAMPLES, PhaseType.TRAINING]);
        expect(phaseRes.steps[0].order).toBe(1);
        expect(dayModelMock.findByIdAndUpdate).toHaveBeenCalledWith(
            dayId.toString(),
            { $set: { isPublished: false } },
            { new: true },
        );

        // Publishing when 0 steps exist must fail
        dayModelMock.findById = vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({
                        _id: dayId,
                        dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                        isPublished: false,
                    }),
                }),
            }),
        });
        stepModelForDayMock.countDocuments = vi.fn().mockReturnValueOnce({
            exec: vi.fn().mockResolvedValue(0),
        });
        await expect(dayService.publishDayContent(dayId.toString(), AppLanguage.EN)).rejects.toThrow(
            BadRequestException,
        );

        // Publishing when steps exist succeeds and sets isPublished: true
        stepModelForDayMock.countDocuments = vi.fn().mockReturnValueOnce({
            exec: vi.fn().mockResolvedValue(2),
        });
        const pubRes = await dayService.publishDayContent(dayId.toString(), AppLanguage.EN);
        expect(pubRes.isPublished).toBe(true);
        expect(pubRes.totalSteps).toBe(2);
        expect(pubRes.savedPhases).toEqual([PhaseType.LEARNING, PhaseType.EXAMPLES]);
        expect(dayModelMock.updateOne).toHaveBeenCalledWith(
            { _id: dayId },
            { $set: { isPublished: true } },
        );
    });

    it('updateDayPhaseContent syncs only the target phase, shifts colliding other-phase orders, rejects cross-phase IDs, and warns on gaps', async () => {
        const learningStep1Id = new Types.ObjectId();
        const learningStep2Id = new Types.ObjectId();
        const examplesStepId = new Types.ObjectId();

        dayModelMock.findById = vi.fn().mockReturnValue({
            lean: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue({
                    _id: dayId,
                    pattern: DayPattern.PATTERN_1,
                    dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
                    isPublished: false,
                }),
            }),
        });

        const existingStepsInDb = [
            { _id: learningStep1Id, phaseType: PhaseType.LEARNING, order: 1 },
            { _id: learningStep2Id, phaseType: PhaseType.LEARNING, order: 2 },
            { _id: examplesStepId, phaseType: PhaseType.EXAMPLES, order: 3 },
        ];

        // Reject cross-phase step id (EXAMPLES id passed when patching LEARNING)
        stepModelForDayMock.find = vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(existingStepsInDb),
                }),
            }),
        });

        await expect(
            dayService.updateDayPhaseContent(
                dayId.toString(),
                PhaseType.LEARNING,
                {
                    steps: [
                        {
                            id: examplesStepId.toString(),
                            order: 1,
                            data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO' } }] },
                        },
                    ],
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(BadRequestException);

        // Reject duplicate order colliding with another phase's step (EXAMPLES has order 3)
        await expect(
            dayService.updateDayPhaseContent(
                dayId.toString(),
                PhaseType.LEARNING,
                {
                    steps: [
                        {
                            id: learningStep1Id.toString(),
                            order: 3,
                            data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO' } }] },
                        },
                    ],
                },
                AppLanguage.EN,
            ),
        ).rejects.toThrow(ConflictException);

        // Valid sync: keep learningStep1 at 1, insert new step at 4 (auto or explicit free slot), omit learningStep2 (deleted & resequenced)
        stepModelForDayMock.find = vi
            .fn()
            .mockReturnValueOnce({
                // 1. allExistingSteps
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(existingStepsInDb),
                    }),
                }),
            })
            .mockReturnValueOnce({
                // 2. resequenceOrdersAfterDelete
                sort: vi.fn().mockReturnValue({
                    select: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue([]),
                        }),
                    }),
                }),
            })
            .mockReturnValueOnce({
                // 3. finalPhaseSteps (LEARNING)
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            {
                                _id: learningStep1Id,
                                phaseType: PhaseType.LEARNING,
                                layoutType: StepLayoutType.BLOCKS,
                                order: 1,
                                data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'محدث' } }] },
                            },
                            {
                                _id: new Types.ObjectId(),
                                phaseType: PhaseType.LEARNING,
                                layoutType: StepLayoutType.BLOCKS,
                                order: 3,
                                data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'جديد' } }] },
                            },
                        ]),
                    }),
                }),
            })
            .mockReturnValueOnce({
                // 4. allFinalSteps summary
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            { phaseType: PhaseType.LEARNING },
                            { phaseType: PhaseType.LEARNING },
                            { phaseType: PhaseType.EXAMPLES },
                        ]),
                    }),
                }),
            });

        const res = await dayService.updateDayPhaseContent(
            dayId.toString(),
            PhaseType.LEARNING,
            {
                steps: [
                    {
                        id: learningStep1Id.toString(),
                        order: 1,
                        data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'محدث' } }] },
                    },
                    {
                        order: 4,
                        data: { blocks: [{ layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'جديد' } }] },
                    },
                ],
            },
            AppLanguage.EN,
        );

        expect(res.phaseType).toBe(PhaseType.LEARNING);
        expect(res.isPublished).toBe(false);
        expect(res.count).toBe(2);
        expect(res.deletedCount).toBe(1);
        expect(res.totalDaySteps).toBe(3);
        expect(res.savedPhases).toEqual([PhaseType.LEARNING, PhaseType.EXAMPLES]);
        expect(res.remainingPhases).toEqual([PhaseType.TRAINING]);
        expect(cleanupServiceMock.deleteFromStep).toHaveBeenCalledWith(learningStep2Id);
        expect(stepModelForDayMock.bulkWrite).toHaveBeenCalled();
        expect(stepModelForDayMock.insertMany).toHaveBeenCalled();
    });

    it('getDayPatterns filters patterns by partId (Part 2 -> PATTERN_1..7, Part 3 -> PATTERN_8..16, others -> [])', async () => {
        const part2Id = new Types.ObjectId();
        const part3Id = new Types.ObjectId();
        const part1Id = new Types.ObjectId();
        const missingId = new Types.ObjectId();

        partModelMock.findById = vi.fn().mockImplementation((id: string) => ({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(
                        id === part2Id.toString()
                            ? { _id: part2Id, partNameAr: 'الجزء الثاني', partNameEn: 'Part 2', color: 'BLUE', order: 2 }
                            : id === part3Id.toString()
                                ? { _id: part3Id, partNameAr: 'الجزء الثالث', partNameEn: 'Part 3', color: 'GREEN', order: 3 }
                                : id === part1Id.toString()
                                    ? { _id: part1Id, partNameAr: 'الجزء الأول', partNameEn: 'Part 1', color: 'RED', order: 1 }
                                    : null,
                    ),
                }),
            }),
        }));

        const p2Res = await dayService.getDayPatterns(AppLanguage.EN, part2Id.toString());
        expect(p2Res.part).toEqual({
            id: part2Id.toString(),
            partNameAr: 'الجزء الثاني',
            partNameEn: 'Part 2',
            color: 'BLUE',
            order: 2,
        });
        expect(p2Res.count).toBe(7);
        expect(p2Res.patterns.map((p) => p.pattern)).toEqual([
            DayPattern.PATTERN_1,
            DayPattern.PATTERN_2,
            DayPattern.PATTERN_3,
            DayPattern.PATTERN_4,
            DayPattern.PATTERN_5,
            DayPattern.PATTERN_6,
            DayPattern.PATTERN_7,
        ]);

        const p3Res = await dayService.getDayPatterns(AppLanguage.EN, part3Id.toString());
        expect(p3Res.part?.order).toBe(3);
        expect(p3Res.count).toBe(9);
        expect(p3Res.patterns[0].pattern).toBe(DayPattern.PATTERN_8);
        expect(p3Res.patterns[p3Res.patterns.length - 1].pattern).toBe(DayPattern.PATTERN_16);

        const p1Res = await dayService.getDayPatterns(AppLanguage.EN, part1Id.toString());
        expect(p1Res.count).toBe(2);
        expect(p1Res.patterns.map((p) => p.pattern)).toEqual([
            DayPattern.PATTERN_17,
            DayPattern.PATTERN_18,
        ]);

        await expect(dayService.getDayPatterns(AppLanguage.EN, 'not-an-id')).rejects.toThrow(BadRequestException);
        await expect(dayService.getDayPatterns(AppLanguage.EN, missingId.toString())).rejects.toThrow(NotFoundException);
    });

    it('getAllDays filters days by optional partId across its units and lessons', async () => {
        const partId = new Types.ObjectId();
        const unitId = new Types.ObjectId();
        const lessonId = new Types.ObjectId();
        const dayId = new Types.ObjectId();

        partModelMock.findById = vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({ _id: partId }),
                }),
            }),
        });
        unitModelMock.find = vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue([{ _id: unitId }]),
                }),
            }),
        });
        lessonModelMock.find = vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue([{ _id: lessonId }]),
                }),
            }),
        });
        dayModelMock.find = vi.fn().mockReturnValue({
            sort: vi.fn().mockReturnValue({
                populate: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            {
                                _id: dayId,
                                nameAr: 'اليوم الأول',
                                nameEn: 'Day 1',
                                hintAr: 'تلميح',
                                hintEn: 'Hint',
                                headerTextAr: 'عنوان',
                                headerTextEn: 'Header',
                                purposeAr: 'هدف',
                                purposeEn: 'Purpose',
                                fromPage: 1,
                                toPage: 2,
                                pattern: DayPattern.PATTERN_1,
                                dayPhases: [PhaseType.LEARNING],
                                expectedTime: 15,
                                isPublished: true,
                                order: 1,
                                lessonId: {
                                    _id: lessonId,
                                    nameAr: 'الدرس الأول',
                                    nameEn: 'Lesson 1',
                                    days: 1,
                                    order: 1,
                                    unitId: {
                                        _id: unitId,
                                        nameAr: 'الوحدة الأولى',
                                        nameEn: 'Unit 1',
                                        order: 1,
                                        partId: {
                                            _id: partId,
                                            partNameAr: 'الجزء الثاني',
                                            partNameEn: 'Part 2',
                                            order: 2,
                                        },
                                    },
                                },
                            },
                        ]),
                    }),
                }),
            }),
        });

        const res = await dayService.getAllDays({ partId: partId.toString(), isPublished: '1' as unknown as boolean }, AppLanguage.EN);
        expect(dayModelMock.find).toHaveBeenCalledWith({ isPublished: true, lessonId: { $in: [lessonId] } });
        expect(res.count).toBe(1);
        expect(res.days[0].id).toBe(dayId.toString());
        expect(res.days[0].partId).toEqual({
            id: partId.toString(),
            partNameAr: 'الجزء الثاني',
            partNameEn: 'Part 2',
            order: 2,
        });

        await dayService.getAllDays({ isPublished: '0' as unknown as boolean }, AppLanguage.EN);
        expect(dayModelMock.find).toHaveBeenLastCalledWith({ isPublished: false });
    });
});
