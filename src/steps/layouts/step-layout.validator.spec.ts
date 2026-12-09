import { describe, it, expect } from 'vitest';
import { validateStepLayoutData } from './step-layout.validator.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { stepLayoutSamples } from './step-layout.samples.js';

describe('validateStepLayoutData (13 StepLayoutType values)', () => {
    it.each(Object.values(StepLayoutType))(
        'accepts sample payload for %s',
        (layoutType) => {
            const result = validateStepLayoutData(layoutType, stepLayoutSamples[layoutType]);
            expect(result.valid).toBe(true);
        },
    );

    it('accepts PATTERN_3 variants: NUMBERED-NOTES (numbered: false), TRANSFORM-TABLE (parts & isTarget), PARTS-TO-WORD (isHighlighted)', () => {
        expect(
            validateStepLayoutData(StepLayoutType.NUMBERED_NOTES, {
                heading: 'كراسي الألف',
                numbered: false,
                items: ['لا نقرأ الكرسي،', 'نقرأ المد الذي عليه'],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.TRANSFORM_TABLE, {
                columns: ['الكرسي', 'المد', 'نطقًا', 'كتابة'],
                rows: [
                    {
                        cells: [
                            { text: 'ـىٰـ' },
                            { text: 'ا', isTarget: true },
                            { parts: [{ text: 'بَـ', audioUrl: 'asset:a.mp3' }, { text: 'ـنَا' }] },
                            { text: 'بَنَىٰهَا', audioUrl: 'asset:a.mp3' },
                        ],
                    },
                ],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.PARTS_TO_WORD, {
                words: [
                    {
                        parts: [
                            { text: 'طَـ', audioUrl: 'asset:a.mp3' },
                            { text: 'هَا', audioUrl: 'asset:b.mp3', isHighlighted: true },
                        ],
                        word: { text: 'طَحَىٰهَا', audioUrl: 'asset:a.mp3' },
                    },
                ],
            }).valid,
        ).toBe(true);
    });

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
