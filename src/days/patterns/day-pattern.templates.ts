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
    blocks: PatternBlockTemplate[];
}

export interface PatternPhaseTemplate {
    order: number;
    phaseType: PhaseType;
    steps: PatternStepTemplate[];
}

/**
 * Ordered blueprint for each DayPattern defining the exact sequence of phases,
 * steps per phase, and inner block layouts per step (used by GET /days/:dayId/content).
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
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_2 },
                    ],
                },
                {
                    order: 4,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.GRID_4 },
                    ],
                },
                {
                    order: 5,
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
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
                    blocks: [
                        { order: 1, layoutType: StepLayoutType.BANNER },
                        { order: 2, layoutType: StepLayoutType.QURAN_EXAMPLES },
                    ],
                },
            ],
        },
    ],
};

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
};
