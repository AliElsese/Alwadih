import { DayPattern } from '../enums/day-pattern.enum.js';
import { PhaseType } from '../enums/phase-type.enum.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';

export interface PatternBlockTemplate {
    order: number;
    layoutType: StepLayoutType;
}

export interface PatternStepTemplate {
    order: number;
    phaseType: PhaseType;
    layoutType: StepLayoutType;
    hasTab?: boolean;
    previewImageUrl: string | null;
    blocks: PatternBlockTemplate[];
}

export interface PatternPhaseTemplate {
    order: number;
    phaseType: PhaseType;
    steps: PatternStepTemplate[];
}

const PATTERN_PREVIEW_BASE_URL = (
    process.env.R2_PUBLIC_URL?.trim() || 'https://media.alwadih.org'
).replace(/\/+$/, '');

function patternPreviewUrl(fileName: string): string {
    return `${PATTERN_PREVIEW_BASE_URL}/images/patterns/${fileName}`;
}

/**
 * Ordered blueprint for each DayPattern defining the exact sequence of phases,
 * steps per phase, preview image URLs, and inner block layouts per step (used by GET /days/:dayId/content).
 */
export const DAY_PATTERN_TEMPLATES: Record<DayPattern, PatternPhaseTemplate[]> = {
    [DayPattern.PATTERN_1]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p1-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_5 },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p1-s2.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER },
                    ],
                },
            ],
        },
        {
            order: 3,
            phaseType: PhaseType.TRAINING,
            steps: [
                {
                    order: 3,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p1-s3.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_2 },
                    ],
                },
                {
                    order: 4,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p1-s4.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_4 },
                    ],
                },
                {
                    order: 5,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p1-s5.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_4 },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_2]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p2-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.NUMBERED_NOTES },
                        { order: 3, layoutType: StepLayoutType.GRID_3 },
                        { order: 4, layoutType: StepLayoutType.BANNER },
                        { order: 5, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: patternPreviewUrl('p2-s2.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.PARTS_TO_WORD },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: patternPreviewUrl('p2-s3.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_3]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p3-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.NUMBERED_NOTES },
                        { order: 3, layoutType: StepLayoutType.BANNER },
                        { order: 4, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
                {
                    order: 2,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p3-s2.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.NOTEBOOK_PAIRS },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p3-s3.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.PARTS_TO_WORD },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_4]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p4-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.BANNER },
                        { order: 3, layoutType: StepLayoutType.NOTEBOOK_PAIRS },
                        { order: 4, layoutType: StepLayoutType.BANNER },
                        { order: 5, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: patternPreviewUrl('p4-s2.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.TRANSFORM_TABLE },
                        { order: 3, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: patternPreviewUrl('p4-s3.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                        { order: 3, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_5]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p5-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.NUMBERED_NOTES },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p5-s2.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_3 },
                        { order: 3, layoutType: StepLayoutType.GRID_3 },
                        { order: 4, layoutType: StepLayoutType.GRID_2 },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_6]: [
        {
            order: 1,
            phaseType: PhaseType.TRAINING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p6-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_7]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p7-s1.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.NOTE_COLUMNS },
                        { order: 2, layoutType: StepLayoutType.GRID_4 },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: patternPreviewUrl('p7-s2.png'),
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_8]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.BANNER },
                        { order: 3, layoutType: StepLayoutType.TRANSFORM_TABLE },
                        { order: 4, layoutType: StepLayoutType.RULE_CARD },
                        { order: 5, layoutType: StepLayoutType.BANNER },
                        { order: 6, layoutType: StepLayoutType.GRID_5 },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.PARTS_TO_WORD },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_9]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.BANNER },
                        { order: 3, layoutType: StepLayoutType.GRID_5 },
                        { order: 4, layoutType: StepLayoutType.TRANSFORM_TABLE },
                        { order: 5, layoutType: StepLayoutType.RULE_CARD },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.PARTS_TO_WORD },
                        { order: 2, layoutType: StepLayoutType.PARTS_TO_WORD },
                        { order: 3, layoutType: StepLayoutType.PARTS_TO_WORD },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_10]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.TILE_GROUPS },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_11]: [
        {
            order: 1,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS },
                    ],
                },
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_12]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.BANNER },
                        { order: 3, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_13]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.BANNER },
                        { order: 3, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_2 },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_14]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.RULE_CARD },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_2 },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_2 },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_15]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.BANNER },
                        { order: 3, layoutType: StepLayoutType.TILE_GROUPS },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.GRID_2 },
                        { order: 2, layoutType: StepLayoutType.BLOCKS },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_16]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.RULE_CARD },
                        { order: 2, layoutType: StepLayoutType.RULE_CARD },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.EXAMPLES,
            steps: [
                {
                    order: 2,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.TRANSFORM_TABLE },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    hasTab: true,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_17]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_5 },
                    ],
                },
                {
                    order: 2,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_CARDS },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.ARCH_LETTER },
                        { order: 3, layoutType: StepLayoutType.GRID_5 },
                        { order: 4, layoutType: StepLayoutType.PICTURE_WORD },
                    ],
                },
            ],
        },
        {
            order: 2,
            phaseType: PhaseType.TRAINING,
            steps: [
                {
                    order: 4,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_3 },
                    ],
                },
            ],
        },
    ],
    [DayPattern.PATTERN_18]: [
        {
            order: 1,
            phaseType: PhaseType.LEARNING,
            steps: [
                {
                    order: 1,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_CARDS },
                    ],
                },
                {
                    order: 2,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_TRAIN },
                        { order: 3, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 4, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 5, layoutType: StepLayoutType.PICTURE_WORD },
                    ],
                },
                {
                    order: 3,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_TRAIN },
                        { order: 3, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 4, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 5, layoutType: StepLayoutType.PICTURE_WORD },
                    ],
                },
                {
                    order: 4,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_TRAIN },
                        { order: 3, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 4, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 5, layoutType: StepLayoutType.PICTURE_WORD },
                    ],
                },
                {
                    order: 5,
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    previewImageUrl: null,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.LETTER_TRAIN },
                        { order: 3, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 4, layoutType: StepLayoutType.PICTURE_WORD },
                        { order: 5, layoutType: StepLayoutType.PICTURE_WORD },
                    ],
                },
            ],
        },
    ],
};

/**
 * Looks up the fixed preview image URL for a step by `(pattern, phaseType, stepIndexInPhase)`.
 * Returns `null` for extra custom steps beyond the pattern's default blueprint.
 */
export function getPatternStepPreviewImageUrl(
    pattern: DayPattern,
    phaseType: PhaseType,
    stepIndexInPhase: number,
): string | null {
    const phases = DAY_PATTERN_TEMPLATES[pattern];
    if (!phases) return null;
    const phase = phases.find((p) => p.phaseType === phaseType);
    if (!phase) return null;
    return phase.steps[stepIndexInPhase]?.previewImageUrl ?? null;
}

/**
 * Default ordered phases for each DayPattern (derived from DAY_PATTERN_TEMPLATES).
 */
export const DAY_PATTERN_DEFAULT_PHASES: Record<DayPattern, PhaseType[]> = {
    [DayPattern.PATTERN_1]: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
    [DayPattern.PATTERN_2]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_3]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_4]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_5]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_6]: [PhaseType.TRAINING],
    [DayPattern.PATTERN_7]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_8]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_9]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_10]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_11]: [PhaseType.EXAMPLES],
    [DayPattern.PATTERN_12]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_13]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_14]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_15]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_16]: [PhaseType.LEARNING, PhaseType.EXAMPLES],
    [DayPattern.PATTERN_17]: [PhaseType.LEARNING, PhaseType.TRAINING],
    [DayPattern.PATTERN_18]: [PhaseType.LEARNING],
};
