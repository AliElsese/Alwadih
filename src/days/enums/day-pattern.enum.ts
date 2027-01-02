import { StepLayoutType } from '../../steps/enums/step.enum.js';

export enum DayPattern {
    PATTERN_1 = 'PATTERN_1',
    PATTERN_2 = 'PATTERN_2',
    PATTERN_3 = 'PATTERN_3',
    PATTERN_4 = 'PATTERN_4',
    PATTERN_5 = 'PATTERN_5',
    PATTERN_6 = 'PATTERN_6',
    PATTERN_7 = 'PATTERN_7',
    PATTERN_8 = 'PATTERN_8',
    PATTERN_9 = 'PATTERN_9',
    PATTERN_10 = 'PATTERN_10',
    PATTERN_11 = 'PATTERN_11',
    PATTERN_12 = 'PATTERN_12',
    PATTERN_13 = 'PATTERN_13',
    PATTERN_14 = 'PATTERN_14',
    PATTERN_15 = 'PATTERN_15',
    PATTERN_16 = 'PATTERN_16',
    PATTERN_17 = 'PATTERN_17',
    PATTERN_18 = 'PATTERN_18',
}

/**
 * Maps each DayPattern to its allowed top-level StepLayoutType values.
 */
export const DAY_PATTERN_LAYOUTS: Record<DayPattern, StepLayoutType[]> = {
    [DayPattern.PATTERN_1]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_2]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_3]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_4]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_5]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_6]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_7]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_8]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_9]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_10]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_11]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_12]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_13]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_14]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_15]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_16]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_17]: [StepLayoutType.BLOCKS],
    [DayPattern.PATTERN_18]: [StepLayoutType.BLOCKS],
};

/**
 * Maps each DayPattern to the inner StepLayoutType values used in its default blueprint.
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
    [DayPattern.PATTERN_8]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.GRID_5,
        StepLayoutType.PARTS_TO_WORD,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_9]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.GRID_5,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.PARTS_TO_WORD,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_10]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.TILE_GROUPS,
        StepLayoutType.BANNER,
        StepLayoutType.SYLLABLE_WORD_PAIRS,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_11]: [
        StepLayoutType.BANNER,
        StepLayoutType.SYLLABLE_WORD_PAIRS,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_12]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_13]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.GRID_2,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_14]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.GRID_2,
    ],
    [DayPattern.PATTERN_15]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.TILE_GROUPS,
        StepLayoutType.GRID_2,
        StepLayoutType.BLOCKS,
        StepLayoutType.SYLLABLE_WORD_PAIRS,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_16]: [
        StepLayoutType.RULE_CARD,
        StepLayoutType.BANNER,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.QURAN_EXAMPLES,
    ],
    [DayPattern.PATTERN_17]: [
        StepLayoutType.GRID_5,
        StepLayoutType.LETTER_CARDS,
        StepLayoutType.ARCH_LETTER,
        StepLayoutType.PICTURE_WORD,
        StepLayoutType.GRID_3,
        StepLayoutType.BANNER,
    ],
    [DayPattern.PATTERN_18]: [
        StepLayoutType.LETTER_CARDS,
        StepLayoutType.LETTER_TRAIN,
        StepLayoutType.PICTURE_WORD,
        StepLayoutType.BANNER,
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


/**
 * Maps curriculum Part `order` to its associated DayPatterns:
 * - Part 1 (`order: 1`): PATTERN_17, PATTERN_18
 * - Part 2 (`order: 2`): PATTERN_1 through PATTERN_7
 * - Part 3 (`order: 3`): PATTERN_8 through PATTERN_16
 */
export const PART_ORDER_PATTERNS: Readonly<Record<number, readonly DayPattern[]>> = {
    1: [
        DayPattern.PATTERN_17,
        DayPattern.PATTERN_18,
    ],
    2: [
        DayPattern.PATTERN_1,
        DayPattern.PATTERN_2,
        DayPattern.PATTERN_3,
        DayPattern.PATTERN_4,
        DayPattern.PATTERN_5,
        DayPattern.PATTERN_6,
        DayPattern.PATTERN_7,
    ],
    3: [
        DayPattern.PATTERN_8,
        DayPattern.PATTERN_9,
        DayPattern.PATTERN_10,
        DayPattern.PATTERN_11,
        DayPattern.PATTERN_12,
        DayPattern.PATTERN_13,
        DayPattern.PATTERN_14,
        DayPattern.PATTERN_15,
        DayPattern.PATTERN_16,
    ],
};
