import { describe, it, expect } from 'vitest';
import { validateStepLayoutData } from './step-layout.validator.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { stepLayoutSamples } from './step-layout.samples.js';

describe('validateStepLayoutData (9 StepLayoutType values)', () => {
    it.each(Object.values(StepLayoutType))(
        'accepts sample payload for %s',
        (layoutType) => {
            const result = validateStepLayoutData(layoutType, stepLayoutSamples[layoutType]);
            expect(result.valid).toBe(true);
        },
    );

    it.each([StepLayoutType.GRID_2, StepLayoutType.GRID_3, StepLayoutType.GRID_4, StepLayoutType.GRID_5])(
        'rejects empty items for %s',
        (layoutType) => {
            const result = validateStepLayoutData(layoutType, { items: [] });
            expect(result.valid).toBe(false);
        },
    );

    it('rejects LETTER-FORMS-WORD-BUILDER missing sections and letterForms/examples', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, { title: 'Only title' });
        expect(result.valid).toBe(false);
    });

    it.each([
        StepLayoutType.RULE_CARD,
        StepLayoutType.NUMBERED_NOTES,
        StepLayoutType.TRANSFORM_TABLE,
        StepLayoutType.PARTS_TO_WORD,
    ])('rejects empty data object for %s', (layoutType) => {
        const result = validateStepLayoutData(layoutType, {});
        expect(result.valid).toBe(false);
    });
});
