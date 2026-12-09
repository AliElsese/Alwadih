import { StepLayoutType } from '../enums/step.enum.js';

/** Layouts that belong to the GRID family (share the same data shape). */
const GRID_LAYOUTS: ReadonlySet<string> = new Set([
    StepLayoutType.GRID_2,
    StepLayoutType.GRID_3,
    StepLayoutType.GRID_4,
    StepLayoutType.GRID_5,
]);

/** New layouts whose detailed payload schemas will be finalized in the content stage. */
const STRUCTURED_OBJECT_LAYOUTS: ReadonlySet<string> = new Set([
    StepLayoutType.RULE_CARD,
    StepLayoutType.NUMBERED_NOTES,
    StepLayoutType.TRANSFORM_TABLE,
    StepLayoutType.PARTS_TO_WORD,
]);

export interface ValidationResult {
    valid: boolean;
    message?: string;
}

/**
 * Validates the `data` object against the expected shape for the given `layoutType`.
 * Returns { valid: true } on success, or { valid: false, message } on failure.
 */
export function validateStepLayoutData(
    layoutType: StepLayoutType,
    data: Record<string, unknown>,
): ValidationResult {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { valid: false, message: 'Step data must be a non-null object.' };
    }

    // ── GRID family (GRID-2, GRID-3, GRID-4, GRID-5) ─────────────────────────
    if (GRID_LAYOUTS.has(layoutType)) {
        return validateGridData(data);
    }

    // ── LETTER-FORMS-WORD-BUILDER ─────────────────────────────────────────────
    if (layoutType === StepLayoutType.LETTER_FORMS_WORD_BUILDER) {
        return validateLetterFormsWordBuilderData(data);
    }

    // ── RULE-CARD, NUMBERED-NOTES, TRANSFORM-TABLE, PARTS-TO-WORD ────────────
    if (STRUCTURED_OBJECT_LAYOUTS.has(layoutType)) {
        if (Object.keys(data).length === 0) {
            return { valid: false, message: `Step data cannot be empty for layoutType "${layoutType}".` };
        }
        return { valid: true };
    }

    return { valid: false, message: `No data validator defined for layoutType "${layoutType}".` };
}

// ─── LETTER-FORMS-WORD-BUILDER validator ─────────────────────────────────────
function validateLetterFormsWordBuilderData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.subtitle !== undefined && (typeof data.subtitle !== 'string' || data.subtitle.trim() === '')) {
        return { valid: false, message: 'data.subtitle must be a non-empty string when provided.' };
    }

    if (data.sections !== undefined) {
        if (!Array.isArray(data.sections)) {
            return { valid: false, message: 'data.sections must be an array for LETTER-FORMS-WORD-BUILDER.' };
        }

        if (data.sections.length === 0) {
            return { valid: false, message: 'data.sections must contain at least one section.' };
        }

        for (let s = 0; s < data.sections.length; s++) {
            const section = data.sections[s];
            if (typeof section !== 'object' || section === null) {
                return { valid: false, message: `data.sections[${s}] must be an object.` };
            }
            const secRec = section as Record<string, unknown>;

            if (secRec.title !== undefined && (typeof secRec.title !== 'string' || secRec.title.trim() === '')) {
                return { valid: false, message: `data.sections[${s}].title must be a non-empty string when provided.` };
            }

            const formsRes = validateLetterFormsList(secRec.letterForms, `data.sections[${s}].letterForms`);
            if (!formsRes.valid) return formsRes;

            const exRes = validateExamplesList(secRec.examples, `data.sections[${s}].examples`);
            if (!exRes.valid) return exRes;
        }

        return { valid: true };
    }

    if (data.letterForms !== undefined || data.examples !== undefined) {
        const formsRes = validateLetterFormsList(data.letterForms, 'data.letterForms');
        if (!formsRes.valid) return formsRes;

        const exRes = validateExamplesList(data.examples, 'data.examples');
        if (!exRes.valid) return exRes;

        return { valid: true };
    }

    return {
        valid: false,
        message: 'LETTER-FORMS-WORD-BUILDER must contain either "sections" or ("letterForms" and "examples").',
    };
}

function validateLetterFormsList(forms: unknown, path: string): ValidationResult {
    if (!Array.isArray(forms)) {
        return { valid: false, message: `${path} must be an array.` };
    }

    if (forms.length === 0) {
        return { valid: false, message: `${path} must contain at least one item.` };
    }

    for (let i = 0; i < forms.length; i++) {
        const item = forms[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `${path}[${i}] must be an object.` };
        }
        const record = item as Record<string, unknown>;
        if (typeof record.text !== 'string' || record.text.trim() === '') {
            return {
                valid: false,
                message: `${path}[${i}].text is required and must be a non-empty string.`,
            };
        }
        if (record.audioUrl !== undefined && (typeof record.audioUrl !== 'string' || record.audioUrl.trim() === '')) {
            return {
                valid: false,
                message: `${path}[${i}].audioUrl must be a non-empty string when provided.`,
            };
        }
        if (record.isTarget !== undefined && typeof record.isTarget !== 'boolean') {
            return {
                valid: false,
                message: `${path}[${i}].isTarget must be a boolean when provided.`,
            };
        }
    }

    return { valid: true };
}

function validateExamplesList(examples: unknown, path: string): ValidationResult {
    if (!Array.isArray(examples)) {
        return { valid: false, message: `${path} must be an array.` };
    }

    if (examples.length === 0) {
        return { valid: false, message: `${path} must contain at least one example.` };
    }

    for (let i = 0; i < examples.length; i++) {
        const example = examples[i];
        if (typeof example !== 'object' || example === null) {
            return { valid: false, message: `${path}[${i}] must be an object.` };
        }
        const ex = example as Record<string, unknown>;

        const firstLetterRes = validateAudioWordPart(ex.firstLetter, `${path}[${i}].firstLetter`, true);
        if (!firstLetterRes.valid) return firstLetterRes;

        const targetLetterRes = validateAudioWordPart(ex.targetLetter, `${path}[${i}].targetLetter`, false);
        if (!targetLetterRes.valid) return targetLetterRes;

        const blendedRes = validateAudioWordPart(ex.blendedPart, `${path}[${i}].blendedPart`, true);
        if (!blendedRes.valid) return blendedRes;

        const remainingRes = validateAudioWordPart(ex.remainingLetter, `${path}[${i}].remainingLetter`, false);
        if (!remainingRes.valid) return remainingRes;

        const fullWordRes = validateAudioWordPart(ex.fullWord, `${path}[${i}].fullWord`, true);
        if (!fullWordRes.valid) return fullWordRes;
    }

    return { valid: true };
}

function validateAudioWordPart(
    part: unknown,
    path: string,
    requireAudio: boolean,
): ValidationResult {
    if (typeof part !== 'object' || part === null) {
        return { valid: false, message: `${path} must be an object.` };
    }

    const rec = part as Record<string, unknown>;
    if (typeof rec.text !== 'string' || rec.text.trim() === '') {
        return { valid: false, message: `${path}.text is required and must be a non-empty string.` };
    }

    if (requireAudio) {
        if (typeof rec.audioUrl !== 'string' || rec.audioUrl.trim() === '') {
            return { valid: false, message: `${path}.audioUrl is required and must be a non-empty string.` };
        }
    } else if (rec.audioUrl !== undefined && (typeof rec.audioUrl !== 'string' || rec.audioUrl.trim() === '')) {
        return { valid: false, message: `${path}.audioUrl must be a non-empty string when provided.` };
    }

    return { valid: true };
}

// ─── GRID validator ───────────────────────────────────────────────────────────
function validateGridData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.subtitle !== undefined && (typeof data.subtitle !== 'string' || data.subtitle.trim() === '')) {
        return { valid: false, message: 'data.subtitle must be a non-empty string when provided.' };
    }

    if (!Array.isArray(data.items)) {
        return { valid: false, message: 'data.items must be an array for GRID layout types.' };
    }

    if (data.items.length === 0) {
        return { valid: false, message: 'data.items must contain at least one item.' };
    }

    for (let i = 0; i < (data.items as unknown[]).length; i++) {
        const item = (data.items as unknown[])[i];

        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.items[${i}] must be an object.` };
        }

        const record = item as Record<string, unknown>;

        if (typeof record.text !== 'string' || record.text.trim() === '') {
            return {
                valid: false,
                message: `data.items[${i}].text is required and must be a non-empty string (Arabic letter).`,
            };
        }

        if (typeof record.audioUrl !== 'string' || record.audioUrl.trim() === '') {
            return {
                valid: false,
                message: `data.items[${i}].audioUrl is required and must be a non-empty string (audio URL).`,
            };
        }
    }

    return { valid: true };
}
