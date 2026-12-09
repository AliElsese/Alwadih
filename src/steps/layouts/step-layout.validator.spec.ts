import { describe, it, expect } from 'vitest';
import { validateStepLayoutData } from './step-layout.validator.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { stepLayoutSamples } from './step-layout.samples.js';

describe('validateStepLayoutData (12 StepLayoutType values)', () => {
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

    it('rejects nested BLOCKS inside BLOCKS', () => {
        const result = validateStepLayoutData(StepLayoutType.BLOCKS, {
            blocks: [
                {
                    layoutType: StepLayoutType.BLOCKS,
                    data: { blocks: [] },
                },
            ],
        });
        expect(result.valid).toBe(false);
    });

    it('rejects BLOCKS with invalid inner block data', () => {
        const result = validateStepLayoutData(StepLayoutType.BLOCKS, {
            blocks: [
                {
                    layoutType: StepLayoutType.QURAN_EXAMPLES,
                    data: { examples: [{ id: 'bad', text: 'نص', surah: 0, ayah: 1, target: 'mushaf' }] },
                },
            ],
        });
        expect(result.valid).toBe(false);
    });
});
