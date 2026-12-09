import { StepLayoutType } from '../../steps/enums/step.enum.js';

export enum DayPattern {
    PATTERN_1 = 'PATTERN_1',
    PATTERN_2 = 'PATTERN_2',
    PATTERN_3 = 'PATTERN_3',
    PATTERN_4 = 'PATTERN_4',
    PATTERN_5 = 'PATTERN_5',
    PATTERN_6 = 'PATTERN_6',
    PATTERN_7 = 'PATTERN_7',
}

/**
 * Maps each Part 1 DayPattern to its allowed top-level StepLayoutType values.
 */
export const DAY_PATTERN_LAYOUTS: Record<DayPattern, StepLayoutType[]> = {
    [DayPattern.PATTERN_1]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_2]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_3]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_4]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_5]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_6]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_7]: [StepLayoutType.BLOCKS],
};

/**
 * Maps each Part 1 DayPattern to the inner StepLayoutType values allowed inside a BLOCKS step.
 */
export const DAY_PATTERN_BLOCK_LAYOUTS: Record<DayPattern, StepLayoutType[]> = {
    [DayPattern.PATTERN_1]: [
        StepLayoutType.GRID_5,
        StepLayoutType.LETTER_FORMS_WORD_BUILDER,
        StepLayoutType.GRID_2,
        StepLayoutType.GRID_4,
        StepLayoutType.BANNER,
    ],
    [DayPattern.PATTERN_2]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.NUMBERED_NOTES,
        StepLayoutType.GRID_3,
        StepLayoutType.BANNER,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.PARTS_TO_WORD,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_3]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.NUMBERED_NOTES,
        StepLayoutType.BANNER,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.NOTEBOOK_PAIRS,
        StepLayoutType.PARTS_TO_WORD,
    ],
    [DayPattern.PATTERN_4]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.NOTEBOOK_PAIRS,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_5]: [
        StepLayoutType.NUMBERED_NOTES,
        StepLayoutType.GRID_3,
        StepLayoutType.GRID_2,
        StepLayoutType.BANNER,
    ],
    [DayPattern.PATTERN_6]: [
        StepLayoutType.BANNER,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_7]: [
        StepLayoutType.BANNER,
        StepLayoutType.QURAN_EXAMPLES,
        StepLayoutType.GRID_4,
        StepLayoutType.NOTE_COLUMNS,
    ],
};

export function getAllowedLayoutsForPattern(pattern?: DayPattern): StepLayoutType[] {
    if (!pattern) {
        return [];
    }
    return DAY_PATTERN_LAYOUTS[pattern] ?? [];
}

export function getAllowedBlockLayoutsForPattern(pattern?: DayPattern): StepLayoutType[] {
    if (!pattern) {
        return [];
    }
    return DAY_PATTERN_BLOCK_LAYOUTS[pattern] ?? [];
}
