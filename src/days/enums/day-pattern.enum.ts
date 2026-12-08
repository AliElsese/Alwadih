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
}

/**
 * Maps each Part 1 DayPattern to its allowed StepLayoutType values.
 * Patterns 2-8 are initialized as empty arrays until their layouts are assigned.
 */
export const DAY_PATTERN_LAYOUTS: Record<DayPattern, StepLayoutType[]> = {
    [DayPattern.PATTERN_1]: [
        StepLayoutType.GRID_5,
        StepLayoutType.LETTER_FORMS_WORD_BUILDER,
        StepLayoutType.GRID_2,
        StepLayoutType.GRID_4,
    ],
    [DayPattern.PATTERN_2]: [],
    [DayPattern.PATTERN_3]: [],
    [DayPattern.PATTERN_4]: [],
    [DayPattern.PATTERN_5]: [],
    [DayPattern.PATTERN_6]: [],
    [DayPattern.PATTERN_7]: [],
    [DayPattern.PATTERN_8]: [],
};

export function getAllowedLayoutsForPattern(pattern?: DayPattern): StepLayoutType[] {
    if (!pattern) {
        return [];
    }
    return DAY_PATTERN_LAYOUTS[pattern] ?? [];
}
