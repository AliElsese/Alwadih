import { StepLayoutType } from '../enums/step.enum.js';

/** Layouts that belong to the GRID family (share the same data shape). */
const GRID_LAYOUTS: ReadonlySet<string> = new Set([
    StepLayoutType.GRID_2,
    StepLayoutType.GRID_4,
    StepLayoutType.GRID_5,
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
    if (!data || typeof data !== 'object') {
        return { valid: false, message: 'Step data must be a non-null object.' };
    }

    // ── GRID family ───────────────────────────────────────────────────────────
    if (GRID_LAYOUTS.has(layoutType)) {
        return validateGridData(data);
    }

    // ── LETTER-FORMS-WORD-BUILDER ─────────────────────────────────────────────
    if (layoutType === StepLayoutType.LETTER_FORMS_WORD_BUILDER) {
        return validateLetterFormsWordBuilderData(data);
    }

    // ── RULE-EXPLANATION-TRANSFORMATION ───────────────────────────────────────
    if (layoutType === StepLayoutType.RULE_EXPLANATION_TRANSFORMATION) {
        return validateRuleExplanationTransformationData(data);
    }

    // ── PHONICS-EQUATIONS ─────────────────────────────────────────────────────
    if (layoutType === StepLayoutType.PHONICS_EQUATIONS) {
        return validatePhonicsEquationsData(data);
    }

    // ── SENTENCE-LIST ─────────────────────────────────────────────────────────
    if (layoutType === StepLayoutType.SENTENCE_LIST) {
        return validateSentenceListData(data);
    }

    // ── CHAIRS-RULE-TRANSFORMATION ─────────────────────────────────────────────
    if (layoutType === StepLayoutType.CHAIRS_RULE_TRANSFORMATION) {
        return validateChairsRuleTransformationData(data);
    }

    // ── NOTEBOOK-PAIRS-GRID ───────────────────────────────────────────────────
    if (layoutType === StepLayoutType.NOTEBOOK_PAIRS_GRID) {
        return validateNotebookPairsGridData(data);
    }

    // Unknown layoutType – fail safe (should never reach here if enum is in sync)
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

    // Case 1: Multiple sections provided (e.g. Day 1 Step 2 with Hamza section + Baa section)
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

    // Case 2: Single section directly on data (letterForms + examples)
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

        // 1. firstLetter (required text & audioUrl)
        const firstLetterRes = validateAudioWordPart(ex.firstLetter, `${path}[${i}].firstLetter`, true);
        if (!firstLetterRes.valid) return firstLetterRes;

        // 2. targetLetter (required text, optional audioUrl)
        const targetLetterRes = validateAudioWordPart(ex.targetLetter, `${path}[${i}].targetLetter`, false);
        if (!targetLetterRes.valid) return targetLetterRes;

        // 3. blendedPart (required text & audioUrl)
        const blendedRes = validateAudioWordPart(ex.blendedPart, `${path}[${i}].blendedPart`, true);
        if (!blendedRes.valid) return blendedRes;

        // 4. remainingLetter (required text, optional audioUrl)
        const remainingRes = validateAudioWordPart(ex.remainingLetter, `${path}[${i}].remainingLetter`, false);
        if (!remainingRes.valid) return remainingRes;

        // 5. fullWord (required text & audioUrl)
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

// ─── RULE-EXPLANATION-TRANSFORMATION validator ───────────────────────────────
function validateRuleExplanationTransformationData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.subtitle !== undefined && (typeof data.subtitle !== 'string' || data.subtitle.trim() === '')) {
        return { valid: false, message: 'data.subtitle must be a non-empty string when provided.' };
    }

    // 1. rule box
    if (typeof data.rule !== 'object' || data.rule === null) {
        return { valid: false, message: 'data.rule is required and must be an object.' };
    }
    const ruleRec = data.rule as Record<string, unknown>;
    if (typeof ruleRec.title !== 'string' || ruleRec.title.trim() === '') {
        return { valid: false, message: 'data.rule.title is required and must be a non-empty string.' };
    }
    if (typeof ruleRec.definition !== 'string' || ruleRec.definition.trim() === '') {
        return { valid: false, message: 'data.rule.definition is required and must be a non-empty string.' };
    }
    if (!Array.isArray(ruleRec.letters) || ruleRec.letters.length === 0) {
        return { valid: false, message: 'data.rule.letters must be a non-empty array.' };
    }
    for (let i = 0; i < ruleRec.letters.length; i++) {
        const item = ruleRec.letters[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.rule.letters[${i}] must be an object.` };
        }
        const letRec = item as Record<string, unknown>;
        if (typeof letRec.text !== 'string' || letRec.text.trim() === '') {
            return { valid: false, message: `data.rule.letters[${i}].text is required and must be a non-empty string.` };
        }
    }

    // 2. conditions box
    if (typeof data.conditions !== 'object' || data.conditions === null) {
        return { valid: false, message: 'data.conditions is required and must be an object.' };
    }
    const condRec = data.conditions as Record<string, unknown>;
    if (typeof condRec.title !== 'string' || condRec.title.trim() === '') {
        return { valid: false, message: 'data.conditions.title is required and must be a non-empty string.' };
    }
    if (!Array.isArray(condRec.items) || condRec.items.length === 0) {
        return { valid: false, message: 'data.conditions.items must be a non-empty array of strings.' };
    }
    for (let i = 0; i < condRec.items.length; i++) {
        if (typeof condRec.items[i] !== 'string' || (condRec.items[i] as string).trim() === '') {
            return { valid: false, message: `data.conditions.items[${i}] must be a non-empty string.` };
        }
    }

    // 3. quickPairs
    if (!Array.isArray(data.quickPairs) || data.quickPairs.length === 0) {
        return { valid: false, message: 'data.quickPairs is required and must be a non-empty array.' };
    }
    for (let i = 0; i < data.quickPairs.length; i++) {
        const item = data.quickPairs[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.quickPairs[${i}] must be an object.` };
        }
        const pairRec = item as Record<string, unknown>;
        if (typeof pairRec.short !== 'string' || pairRec.short.trim() === '') {
            return { valid: false, message: `data.quickPairs[${i}].short is required and must be a non-empty string.` };
        }
        if (typeof pairRec.long !== 'string' || pairRec.long.trim() === '') {
            return { valid: false, message: `data.quickPairs[${i}].long is required and must be a non-empty string.` };
        }
    }

    // 4. transformationTable
    if (!Array.isArray(data.transformationTable) || data.transformationTable.length === 0) {
        return { valid: false, message: 'data.transformationTable is required and must be a non-empty array.' };
    }
    for (let i = 0; i < data.transformationTable.length; i++) {
        const item = data.transformationTable[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.transformationTable[${i}] must be an object.` };
        }
        const rowRec = item as Record<string, unknown>;
        if (typeof rowRec.shortSound !== 'string' || rowRec.shortSound.trim() === '') {
            return { valid: false, message: `data.transformationTable[${i}].shortSound is required and must be a non-empty string.` };
        }
        if (typeof rowRec.maddLetter !== 'string' || rowRec.maddLetter.trim() === '') {
            return { valid: false, message: `data.transformationTable[${i}].maddLetter is required and must be a non-empty string.` };
        }
        if (typeof rowRec.longSound !== 'string' || rowRec.longSound.trim() === '') {
            return { valid: false, message: `data.transformationTable[${i}].longSound is required and must be a non-empty string.` };
        }
    }

    return { valid: true };
}

// ─── PHONICS-EQUATIONS validator ─────────────────────────────────────────────
function validatePhonicsEquationsData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.category !== undefined && (typeof data.category !== 'string' || data.category.trim() === '')) {
        return { valid: false, message: 'data.category must be a non-empty string when provided.' };
    }

    if (!Array.isArray(data.items) || data.items.length === 0) {
        return { valid: false, message: 'data.items is required and must be a non-empty array for PHONICS-EQUATIONS.' };
    }

    for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.items[${i}] must be an object.` };
        }
        const itemRec = item as Record<string, unknown>;

        if (!Array.isArray(itemRec.parts) || itemRec.parts.length === 0) {
            return { valid: false, message: `data.items[${i}].parts is required and must be a non-empty array.` };
        }
        for (let p = 0; p < itemRec.parts.length; p++) {
            const part = itemRec.parts[p];
            if (typeof part !== 'object' || part === null) {
                return { valid: false, message: `data.items[${i}].parts[${p}] must be an object.` };
            }
            const partRec = part as Record<string, unknown>;
            if (typeof partRec.text !== 'string' || partRec.text.trim() === '') {
                return { valid: false, message: `data.items[${i}].parts[${p}].text is required and must be a non-empty string.` };
            }
            if (partRec.isHighlighted !== undefined && typeof partRec.isHighlighted !== 'boolean') {
                return { valid: false, message: `data.items[${i}].parts[${p}].isHighlighted must be a boolean when provided.` };
            }
        }

        if (typeof itemRec.result !== 'string' || itemRec.result.trim() === '') {
            return { valid: false, message: `data.items[${i}].result is required and must be a non-empty string.` };
        }

        if (itemRec.audioUrl !== undefined && (typeof itemRec.audioUrl !== 'string' || itemRec.audioUrl.trim() === '')) {
            return { valid: false, message: `data.items[${i}].audioUrl must be a non-empty string when provided.` };
        }
    }

    return { valid: true };
}

// ─── SENTENCE-LIST validator ─────────────────────────────────────────────────
function validateSentenceListData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.category !== undefined && (typeof data.category !== 'string' || data.category.trim() === '')) {
        return { valid: false, message: 'data.category must be a non-empty string when provided.' };
    }

    if (!Array.isArray(data.items) || data.items.length === 0) {
        return { valid: false, message: 'data.items is required and must be a non-empty array for SENTENCE-LIST.' };
    }

    for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.items[${i}] must be an object.` };
        }
        const itemRec = item as Record<string, unknown>;

        if (typeof itemRec.text !== 'string' || itemRec.text.trim() === '') {
            return { valid: false, message: `data.items[${i}].text is required and must be a non-empty string.` };
        }

        if (itemRec.reference !== undefined && (typeof itemRec.reference !== 'string' || itemRec.reference.trim() === '')) {
            return { valid: false, message: `data.items[${i}].reference must be a non-empty string when provided.` };
        }

        if (itemRec.audioUrl !== undefined && (typeof itemRec.audioUrl !== 'string' || itemRec.audioUrl.trim() === '')) {
            return { valid: false, message: `data.items[${i}].audioUrl must be a non-empty string when provided.` };
        }
    }

    return { valid: true };
}

// ─── CHAIRS-RULE-TRANSFORMATION validator ─────────────────────────────────────
function validateChairsRuleTransformationData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.subtitle !== undefined && (typeof data.subtitle !== 'string' || data.subtitle.trim() === '')) {
        return { valid: false, message: 'data.subtitle must be a non-empty string when provided.' };
    }

    // 1. rule
    if (typeof data.rule !== 'object' || data.rule === null) {
        return { valid: false, message: 'data.rule is required and must be an object.' };
    }
    const ruleRec = data.rule as Record<string, unknown>;
    if (typeof ruleRec.title !== 'string' || ruleRec.title.trim() === '') {
        return { valid: false, message: 'data.rule.title is required and must be a non-empty string.' };
    }
    if (typeof ruleRec.definition !== 'string' || ruleRec.definition.trim() === '') {
        return { valid: false, message: 'data.rule.definition is required and must be a non-empty string.' };
    }
    if (!Array.isArray(ruleRec.chairs) || ruleRec.chairs.length === 0) {
        return { valid: false, message: 'data.rule.chairs is required and must be a non-empty array.' };
    }
    for (let i = 0; i < ruleRec.chairs.length; i++) {
        const item = ruleRec.chairs[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.rule.chairs[${i}] must be an object.` };
        }
        const chairRec = item as Record<string, unknown>;
        if (typeof chairRec.text !== 'string' || chairRec.text.trim() === '') {
            return { valid: false, message: `data.rule.chairs[${i}].text is required and must be a non-empty string.` };
        }
    }

    // 2. note
    if (typeof data.note !== 'object' || data.note === null) {
        return { valid: false, message: 'data.note is required and must be an object.' };
    }
    const noteRec = data.note as Record<string, unknown>;
    if (typeof noteRec.title !== 'string' || noteRec.title.trim() === '') {
        return { valid: false, message: 'data.note.title is required and must be a non-empty string.' };
    }
    if (!Array.isArray(noteRec.items) || noteRec.items.length === 0) {
        return { valid: false, message: 'data.note.items is required and must be a non-empty array of strings.' };
    }
    for (let i = 0; i < noteRec.items.length; i++) {
        if (typeof noteRec.items[i] !== 'string' || (noteRec.items[i] as string).trim() === '') {
            return { valid: false, message: `data.note.items[${i}] must be a non-empty string.` };
        }
    }

    // 3. table
    if (!Array.isArray(data.table) || data.table.length === 0) {
        return { valid: false, message: 'data.table is required and must be a non-empty array.' };
    }
    for (let i = 0; i < data.table.length; i++) {
        const item = data.table[i];
        if (typeof item !== 'object' || item === null) {
            return { valid: false, message: `data.table[${i}] must be an object.` };
        }
        const rowRec = item as Record<string, unknown>;
        if (typeof rowRec.chair !== 'string' || rowRec.chair.trim() === '') {
            return { valid: false, message: `data.table[${i}].chair is required and must be a non-empty string.` };
        }
        if (typeof rowRec.maddLetter !== 'string' || rowRec.maddLetter.trim() === '') {
            return { valid: false, message: `data.table[${i}].maddLetter is required and must be a non-empty string.` };
        }
        if (!Array.isArray(rowRec.spokenParts) || rowRec.spokenParts.length === 0) {
            return { valid: false, message: `data.table[${i}].spokenParts is required and must be a non-empty array.` };
        }
        for (let s = 0; s < rowRec.spokenParts.length; s++) {
            if (typeof rowRec.spokenParts[s] !== 'string' || (rowRec.spokenParts[s] as string).trim() === '') {
                return { valid: false, message: `data.table[${i}].spokenParts[${s}] must be a non-empty string.` };
            }
        }
        if (typeof rowRec.writtenWord !== 'string' || rowRec.writtenWord.trim() === '') {
            return { valid: false, message: `data.table[${i}].writtenWord is required and must be a non-empty string.` };
        }
    }

    return { valid: true };
}

// ─── NOTEBOOK-PAIRS-GRID validator ───────────────────────────────────────────
function validateNotebookPairsGridData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }

    if (data.subtitle !== undefined && (typeof data.subtitle !== 'string' || data.subtitle.trim() === '')) {
        return { valid: false, message: 'data.subtitle must be a non-empty string when provided.' };
    }

    if (!Array.isArray(data.notebooks) || data.notebooks.length === 0) {
        return { valid: false, message: 'data.notebooks is required and must be a non-empty array for NOTEBOOK-PAIRS-GRID.' };
    }

    for (let n = 0; n < data.notebooks.length; n++) {
        const nb = data.notebooks[n];
        if (typeof nb !== 'object' || nb === null) {
            return { valid: false, message: `data.notebooks[${n}] must be an object.` };
        }
        const nbRec = nb as Record<string, unknown>;

        if (!Array.isArray(nbRec.pairs) || nbRec.pairs.length === 0) {
            return { valid: false, message: `data.notebooks[${n}].pairs is required and must be a non-empty array.` };
        }

        for (let p = 0; p < nbRec.pairs.length; p++) {
            const pair = nbRec.pairs[p];
            if (typeof pair !== 'object' || pair === null) {
                return { valid: false, message: `data.notebooks[${n}].pairs[${p}] must be an object.` };
            }
            const pairRec = pair as Record<string, unknown>;

            if (typeof pairRec.short !== 'string' || pairRec.short.trim() === '') {
                return { valid: false, message: `data.notebooks[${n}].pairs[${p}].short is required and must be a non-empty string.` };
            }
            if (typeof pairRec.long !== 'string' || pairRec.long.trim() === '') {
                return { valid: false, message: `data.notebooks[${n}].pairs[${p}].long is required and must be a non-empty string.` };
            }
            if (pairRec.isMissing !== undefined && typeof pairRec.isMissing !== 'boolean') {
                return { valid: false, message: `data.notebooks[${n}].pairs[${p}].isMissing must be a boolean when provided.` };
            }
        }
    }

    return { valid: true };
}
