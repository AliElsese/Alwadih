import { describe, it, expect } from 'vitest';
import { validateStepLayoutData } from './step-layout.validator.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { stepLayoutSamples } from './step-layout.samples.js';

describe('validateStepLayoutData', () => {
    it('should validate all stepLayoutSamples as valid for their respective layoutType', () => {
        for (const layoutType of Object.values(StepLayoutType)) {
            const sample = stepLayoutSamples[layoutType];
            const result = validateStepLayoutData(layoutType, sample);
            expect(result.valid).toBe(true);
            expect(result.message).toBeUndefined();
        }
    });

    it('should reject non-object or null data', () => {
        const result = validateStepLayoutData(StepLayoutType.GRID_4, null as any);
        expect(result.valid).toBe(false);
        expect(result.message).toContain('non-null object');
    });

    it('should reject GRID layout without items array', () => {
        const result = validateStepLayoutData(StepLayoutType.GRID_2, { notItems: [] });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.items must be an array');
    });

    it('should reject GRID layout with empty items array', () => {
        const result = validateStepLayoutData(StepLayoutType.GRID_5, { items: [] });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('at least one item');
    });

    it('should reject GRID layout if item is missing text or text is empty', () => {
        const result = validateStepLayoutData(StepLayoutType.GRID_4, {
            items: [{ text: '', audioUrl: 'https://example.com/audio.mp3' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('text is required and must be a non-empty string');
    });

    it('should reject GRID layout if item is missing audioUrl or audioUrl is empty', () => {
        const result = validateStepLayoutData(StepLayoutType.GRID_2, {
            items: [{ text: 'ب', audioUrl: '   ' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('audioUrl is required and must be a non-empty string');
    });

    it('should accept valid GRID items', () => {
        const result = validateStepLayoutData(StepLayoutType.GRID_4, {
            title: 'تدريب على الحروف',
            subtitle: 'نطقًا أو كتابةً',
            items: [
                { text: 'أ', audioUrl: 'https://example.com/alif.mp3' },
                { text: 'ب', audioUrl: 'https://example.com/baa.mp3' },
            ],
        });
        expect(result.valid).toBe(true);
    });

    // ── LETTER-FORMS-WORD-BUILDER tests ──────────────────────────────────────────
    it('should reject LETTER-FORMS-WORD-BUILDER without sections or letterForms/examples', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {});
        expect(result.valid).toBe(false);
        expect(result.message).toContain('must contain either "sections" or');
    });

    it('should reject LETTER-FORMS-WORD-BUILDER with empty sections array', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {
            sections: [],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.sections must contain at least one section');
    });

    it('should reject LETTER-FORMS-WORD-BUILDER without letterForms in single-section mode', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {
            examples: [],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.letterForms must be an array');
    });

    it('should reject LETTER-FORMS-WORD-BUILDER with empty letterForms', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {
            letterForms: [],
            examples: [{}],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.letterForms must contain at least one item');
    });

    it('should reject LETTER-FORMS-WORD-BUILDER without examples array', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {
            letterForms: [{ text: 'بـ' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.examples must be an array');
    });

    it('should reject LETTER-FORMS-WORD-BUILDER if firstLetter audioUrl is missing', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {
            letterForms: [{ text: 'بـ' }],
            examples: [
                {
                    firstLetter: { text: 'تَ' },
                    targetLetter: { text: 'ـبِـ' },
                    blendedPart: { text: 'تَبِـ', audioUrl: 'https://example.com/tabi.mp3' },
                    remainingLetter: { text: 'عَ' },
                    fullWord: { text: 'تَبِعَ', audioUrl: 'https://example.com/tabia.mp3' },
                },
            ],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.examples[0].firstLetter.audioUrl is required');
    });

    it('should accept valid multi-section LETTER-FORMS-WORD-BUILDER data', () => {
        const sample = stepLayoutSamples[StepLayoutType.LETTER_FORMS_WORD_BUILDER];
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, sample);
        expect(result.valid).toBe(true);
    });

    // ── RULE-EXPLANATION-TRANSFORMATION tests ───────────────────────────────────
    it('should accept valid RULE-EXPLANATION-TRANSFORMATION data', () => {
        const sample = stepLayoutSamples[StepLayoutType.RULE_EXPLANATION_TRANSFORMATION];
        const result = validateStepLayoutData(StepLayoutType.RULE_EXPLANATION_TRANSFORMATION, sample);
        expect(result.valid).toBe(true);
    });

    it('should reject RULE-EXPLANATION-TRANSFORMATION missing rule', () => {
        const result = validateStepLayoutData(StepLayoutType.RULE_EXPLANATION_TRANSFORMATION, {
            conditions: { title: 'شروط', items: ['شرط 1'] },
            quickPairs: [{ short: 'أَ', long: 'ءَا' }],
            transformationTable: [{ shortSound: 'بَ', maddLetter: 'ا', longSound: 'بَا' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.rule is required');
    });

    it('should reject RULE-EXPLANATION-TRANSFORMATION missing transformationTable', () => {
        const result = validateStepLayoutData(StepLayoutType.RULE_EXPLANATION_TRANSFORMATION, {
            rule: { title: 'المد', definition: 'تعريف', letters: [{ text: 'ا' }] },
            conditions: { title: 'شروط', items: ['شرط 1'] },
            quickPairs: [{ short: 'أَ', long: 'ءَا' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.transformationTable is required');
    });

    // ── PHONICS-EQUATIONS tests ─────────────────────────────────────────────────
    it('should accept valid PHONICS-EQUATIONS data', () => {
        const sample = stepLayoutSamples[StepLayoutType.PHONICS_EQUATIONS];
        const result = validateStepLayoutData(StepLayoutType.PHONICS_EQUATIONS, sample);
        expect(result.valid).toBe(true);
    });

    it('should reject PHONICS-EQUATIONS with empty items', () => {
        const result = validateStepLayoutData(StepLayoutType.PHONICS_EQUATIONS, {
            items: [],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.items is required and must be a non-empty array');
    });

    it('should reject PHONICS-EQUATIONS if item result is missing', () => {
        const result = validateStepLayoutData(StepLayoutType.PHONICS_EQUATIONS, {
            items: [
                {
                    parts: [{ text: 'ءَ' }],
                    result: '',
                },
            ],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('result is required');
    });

    // ── SENTENCE-LIST tests ─────────────────────────────────────────────────────
    it('should accept valid SENTENCE-LIST data', () => {
        const sample = stepLayoutSamples[StepLayoutType.SENTENCE_LIST];
        const result = validateStepLayoutData(StepLayoutType.SENTENCE_LIST, sample);
        expect(result.valid).toBe(true);
    });

    it('should reject SENTENCE-LIST with empty items', () => {
        const result = validateStepLayoutData(StepLayoutType.SENTENCE_LIST, {
            items: [],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.items is required and must be a non-empty array');
    });

    it('should reject SENTENCE-LIST if item text is missing', () => {
        const result = validateStepLayoutData(StepLayoutType.SENTENCE_LIST, {
            items: [{ text: '' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('text is required');
    });

    // ── CHAIRS-RULE-TRANSFORMATION tests ────────────────────────────────────────
    it('should accept valid CHAIRS-RULE-TRANSFORMATION data', () => {
        const sample = stepLayoutSamples[StepLayoutType.CHAIRS_RULE_TRANSFORMATION];
        const result = validateStepLayoutData(StepLayoutType.CHAIRS_RULE_TRANSFORMATION, sample);
        expect(result.valid).toBe(true);
    });

    it('should reject CHAIRS-RULE-TRANSFORMATION missing rule', () => {
        const result = validateStepLayoutData(StepLayoutType.CHAIRS_RULE_TRANSFORMATION, {
            note: { title: 'ملاحظة', items: ['شرط 1'] },
            table: [{ chair: 'ـا', maddLetter: 'ا', spokenParts: ['بَ'], writtenWord: 'بَا' }],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.rule is required');
    });

    it('should reject CHAIRS-RULE-TRANSFORMATION missing table', () => {
        const result = validateStepLayoutData(StepLayoutType.CHAIRS_RULE_TRANSFORMATION, {
            rule: { title: 'كراسي', definition: 'تعريف', chairs: [{ text: 'ـا' }] },
            note: { title: 'ملاحظة', items: ['شرط 1'] },
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.table is required');
    });

    // ── NOTEBOOK-PAIRS-GRID tests ───────────────────────────────────────────────
    it('should accept valid NOTEBOOK-PAIRS-GRID data', () => {
        const sample = stepLayoutSamples[StepLayoutType.NOTEBOOK_PAIRS_GRID];
        const result = validateStepLayoutData(StepLayoutType.NOTEBOOK_PAIRS_GRID, sample);
        expect(result.valid).toBe(true);
    });

    it('should reject NOTEBOOK-PAIRS-GRID with empty notebooks', () => {
        const result = validateStepLayoutData(StepLayoutType.NOTEBOOK_PAIRS_GRID, {
            notebooks: [],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('data.notebooks is required and must be a non-empty array');
    });

    it('should reject NOTEBOOK-PAIRS-GRID if pair short text is missing', () => {
        const result = validateStepLayoutData(StepLayoutType.NOTEBOOK_PAIRS_GRID, {
            notebooks: [
                {
                    pairs: [{ short: '', long: 'ءَا' }],
                },
            ],
        });
        expect(result.valid).toBe(false);
        expect(result.message).toContain('short is required');
    });
});
