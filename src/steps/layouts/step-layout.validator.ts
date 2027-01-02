import { StepLayoutType } from '../enums/step.enum.js';
import { BannerVariant } from './step-layout.types.js';
import { isArabicText, isEnglishText } from '../../common/validators/language-text.validator.js';

const VALID_BANNER_VARIANTS: ReadonlySet<string> = new Set(Object.values(BannerVariant));
const VALID_LETTER_POSITIONS: ReadonlySet<string> = new Set(['START', 'MIDDLE', 'END']);

/** Layouts that belong to the GRID family (share the same data shape). */
const GRID_LAYOUTS: ReadonlySet<string> = new Set([
    StepLayoutType.GRID_2,
    StepLayoutType.GRID_3,
    StepLayoutType.GRID_4,
    StepLayoutType.GRID_5,
]);

const VALID_LAYOUT_TYPES: ReadonlySet<string> = new Set(Object.values(StepLayoutType));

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

    if (GRID_LAYOUTS.has(layoutType)) {
        return validateGridData(data);
    }

    switch (layoutType) {
        case StepLayoutType.LETTER_FORMS_WORD_BUILDER:
            return validateLetterFormsWordBuilderData(data);
        case StepLayoutType.RULE_CARD:
            return validateRuleCardData(data);
        case StepLayoutType.NUMBERED_NOTES:
            return validateNumberedNotesData(data);
        case StepLayoutType.BANNER:
            return validateBannerData(data);
        case StepLayoutType.TRANSFORM_TABLE:
            return validateTransformTableData(data);
        case StepLayoutType.PARTS_TO_WORD:
            return validatePartsToWordData(data);
        case StepLayoutType.QURAN_EXAMPLES:
            return validateQuranExamplesData(data);
        case StepLayoutType.NOTEBOOK_PAIRS:
            return validateNotebookPairsData(data);
        case StepLayoutType.NOTE_COLUMNS:
            return validateNoteColumnsData(data);
        case StepLayoutType.TILE_GROUPS:
            return validateTileGroupsData(data);
        case StepLayoutType.SYLLABLE_WORD_PAIRS:
            return validateSyllableWordPairsData(data);
        case StepLayoutType.LETTER_CARDS:
            return validateLetterCardsData(data);
        case StepLayoutType.ARCH_LETTER:
            return validateArchLetterData(data);
        case StepLayoutType.PICTURE_WORD:
            return validatePictureWordData(data);
        case StepLayoutType.LETTER_TRAIN:
            return validateLetterTrainData(data);
        case StepLayoutType.BLOCKS:
            return validateBlocksData(data, 0);
        default:
            return { valid: false, message: `No data validator defined for layoutType "${layoutType}".` };
    }
}

// ─── BLOCKS validator ─────────────────────────────────────────────────────────
function validateBlocksData(data: Record<string, unknown>, depth = 0): ValidationResult {
    if (!Array.isArray(data.blocks) || data.blocks.length === 0) {
        return { valid: false, message: 'data.blocks is required and must be a non-empty array for BLOCKS layout.' };
    }

    for (let i = 0; i < data.blocks.length; i++) {
        const block = data.blocks[i];
        if (typeof block !== 'object' || block === null || Array.isArray(block)) {
            return { valid: false, message: `data.blocks[${i}] must be an object.` };
        }
        const rec = block as Record<string, unknown>;
        const blockLayoutType = rec.layoutType;

        if (typeof blockLayoutType !== 'string' || !VALID_LAYOUT_TYPES.has(blockLayoutType)) {
            return {
                valid: false,
                message: `data.blocks[${i}].layoutType must be a valid StepLayoutType.`,
            };
        }

        if (rec.tabNameAr !== undefined) {
            if (typeof rec.tabNameAr !== 'string' || rec.tabNameAr.trim() === '') {
                return { valid: false, message: `data.blocks[${i}].tabNameAr must be a non-empty string when provided.` };
            }
            if (!isArabicText(rec.tabNameAr)) {
                return { valid: false, message: `data.blocks[${i}].tabNameAr must contain Arabic text only.` };
            }
        }
        if (rec.tabNameEn !== undefined) {
            if (typeof rec.tabNameEn !== 'string' || rec.tabNameEn.trim() === '') {
                return { valid: false, message: `data.blocks[${i}].tabNameEn must be a non-empty string when provided.` };
            }
            if (!isEnglishText(rec.tabNameEn)) {
                return { valid: false, message: `data.blocks[${i}].tabNameEn must contain English text only.` };
            }
        }

        if (!rec.data || typeof rec.data !== 'object' || Array.isArray(rec.data)) {
            return {
                valid: false,
                message: `data.blocks[${i}].data must be a non-null object.`,
            };
        }

        if (blockLayoutType === StepLayoutType.BLOCKS) {
            if (depth >= 1) {
                return {
                    valid: false,
                    message: `data.blocks[${i}].layoutType cannot exceed nested BLOCKS depth of 1.`,
                };
            }
            const nestedRes = validateBlocksData(rec.data as Record<string, unknown>, depth + 1);
            if (!nestedRes.valid) {
                return {
                    valid: false,
                    message: `data.blocks[${i}] (BLOCKS): ${nestedRes.message}`,
                };
            }
            continue;
        }

        const innerRes = validateStepLayoutData(
            blockLayoutType as StepLayoutType,
            rec.data as Record<string, unknown>,
        );
        if (!innerRes.valid) {
            return {
                valid: false,
                message: `data.blocks[${i}] (${blockLayoutType}): ${innerRes.message}`,
            };
        }
    }

    return { valid: true };
}

// ─── RULE-CARD validator ──────────────────────────────────────────────────────
const VALID_RULE_FACT_TONES: ReadonlySet<string> = new Set(['POSITIVE', 'NEGATIVE', 'NEUTRAL']);

function validateRuleCardData(data: Record<string, unknown>): ValidationResult {
    for (const field of ['kind', 'tag', 'term', 'definition'] as const) {
        if (data[field] !== undefined && (typeof data[field] !== 'string' || (data[field] as string).trim() === '')) {
            return { valid: false, message: `data.${field} must be a non-empty string when provided.` };
        }
    }
    if (data.hangingPoints !== undefined && typeof data.hangingPoints !== 'boolean') {
        return { valid: false, message: 'data.hangingPoints must be a boolean when provided.' };
    }
    if (data.letters !== undefined) {
        if (!Array.isArray(data.letters) || data.letters.length === 0) {
            return { valid: false, message: 'data.letters must be a non-empty array when provided.' };
        }
        for (let i = 0; i < data.letters.length; i++) {
            const res = validateTextOptionalAudio(data.letters[i], `data.letters[${i}]`);
            if (!res.valid) return res;
        }
    }
    if (data.facts !== undefined) {
        if (!Array.isArray(data.facts) || data.facts.length === 0) {
            return { valid: false, message: 'data.facts must be a non-empty array when provided.' };
        }
        for (let i = 0; i < data.facts.length; i++) {
            const fact = data.facts[i];
            if (typeof fact !== 'object' || fact === null) {
                return { valid: false, message: `data.facts[${i}] must be an object.` };
            }
            const rec = fact as Record<string, unknown>;
            if (typeof rec.text !== 'string' || rec.text.trim() === '') {
                return { valid: false, message: `data.facts[${i}].text is required and must be a non-empty string.` };
            }
            if (rec.tone !== undefined && (typeof rec.tone !== 'string' || !VALID_RULE_FACT_TONES.has(rec.tone))) {
                return { valid: false, message: `data.facts[${i}].tone must be POSITIVE, NEGATIVE, or NEUTRAL.` };
            }
        }
    }
    if (data.points !== undefined) {
        if (!Array.isArray(data.points) || data.points.length === 0) {
            return { valid: false, message: 'data.points must be a non-empty array when provided.' };
        }
        for (let i = 0; i < data.points.length; i++) {
            const point = data.points[i];
            if (typeof point !== 'object' || point === null) {
                return { valid: false, message: `data.points[${i}] must be an object.` };
            }
            const rec = point as Record<string, unknown>;
            if (typeof rec.text !== 'string' || rec.text.trim() === '') {
                return { valid: false, message: `data.points[${i}].text is required and must be a non-empty string.` };
            }
            for (const optField of ['label', 'marker', 'example'] as const) {
                if (rec[optField] !== undefined && (typeof rec[optField] !== 'string' || (rec[optField] as string).trim() === '')) {
                    return { valid: false, message: `data.points[${i}].${optField} must be a non-empty string when provided.` };
                }
            }
        }
    }
    if (
        data.term === undefined &&
        data.definition === undefined &&
        data.letters === undefined &&
        data.facts === undefined &&
        data.points === undefined
    ) {
        return {
            valid: false,
            message: 'RULE-CARD requires at least one of term, definition, letters, facts, or points.',
        };
    }
    return { valid: true };
}

// ─── NUMBERED-NOTES validator ─────────────────────────────────────────────────
function validateNumberedNotesData(data: Record<string, unknown>): ValidationResult {
    if (data.heading !== undefined && (typeof data.heading !== 'string' || data.heading.trim() === '')) {
        return { valid: false, message: 'data.heading must be a non-empty string when provided.' };
    }
    if (data.numbered !== undefined && typeof data.numbered !== 'boolean') {
        return { valid: false, message: 'data.numbered must be a boolean when provided.' };
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
        return { valid: false, message: 'data.items is required and must be a non-empty array of strings.' };
    }
    for (let i = 0; i < data.items.length; i++) {
        if (typeof data.items[i] !== 'string' || (data.items[i] as string).trim() === '') {
            return { valid: false, message: `data.items[${i}] must be a non-empty string.` };
        }
    }
    return { valid: true };
}

// ─── BANNER validator ─────────────────────────────────────────────────────────
function validateBannerData(data: Record<string, unknown>): ValidationResult {
    const optionalTextFields = ['descriptionAr', 'descriptionEn', 'messageAr', 'messageEn', 'labelAr', 'labelEn', 'audioUrl'] as const;
    for (const field of optionalTextFields) {
        if (data[field] !== undefined && (typeof data[field] !== 'string' || (data[field] as string).trim() === '')) {
            return { valid: false, message: `data.${field} must be a non-empty string when provided.` };
        }
    }

    const arabicBannerFields = ['descriptionAr', 'messageAr', 'labelAr'] as const;
    for (const field of arabicBannerFields) {
        if (data[field] !== undefined && !isArabicText(data[field])) {
            return { valid: false, message: `data.${field} must contain Arabic text only.` };
        }
    }

    const englishBannerFields = ['descriptionEn', 'messageEn', 'labelEn'] as const;
    for (const field of englishBannerFields) {
        if (data[field] !== undefined && !isEnglishText(data[field])) {
            return { valid: false, message: `data.${field} must contain English text only.` };
        }
    }

    if (data.type !== undefined && (typeof data.type !== 'string' || data.type.trim() === '')) {
        return { valid: false, message: 'data.type must be a non-empty string when provided.' };
    }

    if (data.variant !== undefined) {
        if (typeof data.variant !== 'string' || !VALID_BANNER_VARIANTS.has(data.variant)) {
            return {
                valid: false,
                message: `data.variant must be one of: ${Object.values(BannerVariant).join(', ')}.`,
            };
        }

        const hasStr = (val: unknown) => typeof val === 'string' && val.trim() !== '';

        switch (data.variant as BannerVariant) {
            case BannerVariant.DESCRIPTION_ONLY:
                if (!hasStr(data.descriptionAr)) {
                    return { valid: false, message: 'data.descriptionAr is required for BANNER variant DESCRIPTION_ONLY.' };
                }
                break;
            case BannerVariant.DESCRIPTION_MESSAGE:
                if (!hasStr(data.descriptionAr)) {
                    return { valid: false, message: 'data.descriptionAr is required for BANNER variant DESCRIPTION_MESSAGE.' };
                }
                if (!hasStr(data.messageAr)) {
                    return { valid: false, message: 'data.messageAr is required for BANNER variant DESCRIPTION_MESSAGE.' };
                }
                break;
            case BannerVariant.MESSAGE_ONLY:
                if (!hasStr(data.messageAr)) {
                    return { valid: false, message: 'data.messageAr is required for BANNER variant MESSAGE_ONLY.' };
                }
                break;
            case BannerVariant.SOUND_ONLY:
                if (!hasStr(data.audioUrl)) {
                    return { valid: false, message: 'data.audioUrl is required for BANNER variant SOUND_ONLY.' };
                }
                break;
            case BannerVariant.SOUND_WITH_DESCRIPTION:
                if (!hasStr(data.audioUrl)) {
                    return { valid: false, message: 'data.audioUrl is required for BANNER variant SOUND_WITH_DESCRIPTION.' };
                }
                if (!hasStr(data.descriptionAr)) {
                    return { valid: false, message: 'data.descriptionAr is required for BANNER variant SOUND_WITH_DESCRIPTION.' };
                }
                break;
        }
        return { valid: true };
    }

    // Legacy BANNER without variant: require semantic `type` (e.g. INFO, SOUND, letters_grid, etc.)
    if (typeof data.type !== 'string' || data.type.trim() === '') {
        return { valid: false, message: 'data.type is required and must be a non-empty string.' };
    }
    return { valid: true };
}

// ─── TRANSFORM-TABLE validator ────────────────────────────────────────────────
function validateTransformTableData(data: Record<string, unknown>): ValidationResult {
    for (const optStr of ['title', 'heading', 'description', 'caption'] as const) {
        if (data[optStr] !== undefined && (typeof data[optStr] !== 'string' || (data[optStr] as string).trim() === '')) {
            return { valid: false, message: `data.${optStr} must be a non-empty string when provided.` };
        }
    }
    if (data.arrows !== undefined && typeof data.arrows !== 'boolean') {
        return { valid: false, message: 'data.arrows must be a boolean when provided.' };
    }
    if (data.resultColumn !== undefined && (typeof data.resultColumn !== 'number' || !Number.isInteger(data.resultColumn) || data.resultColumn < 0)) {
        return { valid: false, message: 'data.resultColumn must be a non-negative integer when provided.' };
    }
    if (!Array.isArray(data.columns) || data.columns.length === 0) {
        return { valid: false, message: 'data.columns is required and must be a non-empty array of strings.' };
    }
    for (let i = 0; i < data.columns.length; i++) {
        if (typeof data.columns[i] !== 'string' || (data.columns[i] as string).trim() === '') {
            return { valid: false, message: `data.columns[${i}] must be a non-empty string.` };
        }
    }
    if (!Array.isArray(data.rows) || data.rows.length === 0) {
        return { valid: false, message: 'data.rows is required and must be a non-empty array.' };
    }
    for (let r = 0; r < data.rows.length; r++) {
        const row = data.rows[r];
        if (typeof row !== 'object' || row === null) {
            return { valid: false, message: `data.rows[${r}] must be an object.` };
        }
        const rowRec = row as Record<string, unknown>;
        if (!Array.isArray(rowRec.cells) || rowRec.cells.length === 0) {
            return { valid: false, message: `data.rows[${r}].cells is required and must be a non-empty array.` };
        }
        for (let c = 0; c < rowRec.cells.length; c++) {
            const cellRes = validateTransformTableCell(rowRec.cells[c], `data.rows[${r}].cells[${c}]`);
            if (!cellRes.valid) return cellRes;
        }
    }
    return { valid: true };
}

function validateTransformTableCell(cell: unknown, path: string): ValidationResult {
    if (typeof cell !== 'object' || cell === null) {
        return { valid: false, message: `${path} must be an object.` };
    }
    const rec = cell as Record<string, unknown>;
    if (rec.isTarget !== undefined && typeof rec.isTarget !== 'boolean') {
        return { valid: false, message: `${path}.isTarget must be a boolean when provided.` };
    }

    if (rec.parts !== undefined) {
        if (!Array.isArray(rec.parts) || rec.parts.length === 0) {
            return { valid: false, message: `${path}.parts must be a non-empty array when provided.` };
        }
        for (let p = 0; p < rec.parts.length; p++) {
            const partRes = validateTextOptionalAudio(rec.parts[p], `${path}.parts[${p}]`);
            if (!partRes.valid) return partRes;
        }
        return { valid: true };
    }

    return validateTextOptionalAudio(cell, path);
}

// ─── PARTS-TO-WORD validator ──────────────────────────────────────────────────
function validatePartsToWordData(data: Record<string, unknown>): ValidationResult {
    if (!Array.isArray(data.words) || data.words.length === 0) {
        return { valid: false, message: 'data.words is required and must be a non-empty array.' };
    }
    for (let i = 0; i < data.words.length; i++) {
        const entry = data.words[i];
        if (typeof entry !== 'object' || entry === null) {
            return { valid: false, message: `data.words[${i}] must be an object.` };
        }
        const rec = entry as Record<string, unknown>;
        if (!Array.isArray(rec.parts) || rec.parts.length === 0) {
            return { valid: false, message: `data.words[${i}].parts is required and must be a non-empty array.` };
        }
        for (let p = 0; p < rec.parts.length; p++) {
            const part = rec.parts[p];
            const partRes = validateTextOptionalAudio(part, `data.words[${i}].parts[${p}]`);
            if (!partRes.valid) return partRes;
            const partRec = part as Record<string, unknown>;
            if (partRec.isHighlighted !== undefined && typeof partRec.isHighlighted !== 'boolean') {
                return {
                    valid: false,
                    message: `data.words[${i}].parts[${p}].isHighlighted must be a boolean when provided.`,
                };
            }
        }
        const wordRes = validateTextOptionalAudio(rec.word, `data.words[${i}].word`);
        if (!wordRes.valid) return wordRes;
    }
    return { valid: true };
}

// ─── QURAN-EXAMPLES validator ─────────────────────────────────────────────────
function validateQuranExamplesData(data: Record<string, unknown>): ValidationResult {
    if (data.subtitle !== undefined) {
        return {
            valid: false,
            message: 'data.subtitle is not supported for QURAN-EXAMPLES; use data.title instead.',
        };
    }
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }
    if (data.heading !== undefined && (typeof data.heading !== 'string' || data.heading.trim() === '')) {
        return { valid: false, message: 'data.heading must be a non-empty string when provided.' };
    }
    if (!Array.isArray(data.examples) || data.examples.length === 0) {
        return { valid: false, message: 'data.examples is required and must be a non-empty array.' };
    }
    for (let i = 0; i < data.examples.length; i++) {
        const ex = data.examples[i];
        if (typeof ex !== 'object' || ex === null) {
            return { valid: false, message: `data.examples[${i}] must be an object.` };
        }
        const rec = ex as Record<string, unknown>;
        if (typeof rec.text !== 'string' || rec.text.trim() === '') {
            return { valid: false, message: `data.examples[${i}].text is required and must be a non-empty string.` };
        }
        if (typeof rec.surah !== 'number' || !Number.isInteger(rec.surah) || rec.surah < 1) {
            return { valid: false, message: `data.examples[${i}].surah must be an integer >= 1.` };
        }
        if (typeof rec.ayah !== 'number' || !Number.isInteger(rec.ayah) || rec.ayah < 1) {
            return { valid: false, message: `data.examples[${i}].ayah must be an integer >= 1.` };
        }
        if (rec.target !== undefined && (typeof rec.target !== 'string' || rec.target.trim() === '')) {
            return { valid: false, message: `data.examples[${i}].target must be a non-empty string when provided.` };
        }
        if (
            rec.audioUrl !== undefined &&
            (typeof rec.audioUrl !== 'string' || rec.audioUrl.trim() === '')
        ) {
            return {
                valid: false,
                message: `data.examples[${i}].audioUrl must be a non-empty string when provided.`,
            };
        }
    }
    return { valid: true };
}

// ─── NOTEBOOK-PAIRS validator ─────────────────────────────────────────────────
function validateNotebookPairsData(data: Record<string, unknown>): ValidationResult {
    if (data.heading !== undefined && (typeof data.heading !== 'string' || data.heading.trim() === '')) {
        return { valid: false, message: 'data.heading must be a non-empty string when provided.' };
    }
    if (data.revealLabel !== undefined && (typeof data.revealLabel !== 'string' || data.revealLabel.trim() === '')) {
        return { valid: false, message: 'data.revealLabel must be a non-empty string when provided.' };
    }
    if (!Array.isArray(data.pages) || data.pages.length === 0) {
        return { valid: false, message: 'data.pages is required and must be a non-empty array.' };
    }
    for (let pg = 0; pg < data.pages.length; pg++) {
        const page = data.pages[pg];
        if (typeof page !== 'object' || page === null) {
            return { valid: false, message: `data.pages[${pg}] must be an object.` };
        }
        const pageRec = page as Record<string, unknown>;
        if (!Array.isArray(pageRec.pairs) || pageRec.pairs.length === 0) {
            return { valid: false, message: `data.pages[${pg}].pairs is required and must be a non-empty array.` };
        }
        for (let pr = 0; pr < pageRec.pairs.length; pr++) {
            const pair = pageRec.pairs[pr];
            if (typeof pair !== 'object' || pair === null) {
                return { valid: false, message: `data.pages[${pg}].pairs[${pr}] must be an object.` };
            }
            const pairRec = pair as Record<string, unknown>;
            if (pairRec.hidden !== undefined && typeof pairRec.hidden !== 'boolean') {
                return { valid: false, message: `data.pages[${pg}].pairs[${pr}].hidden must be a boolean when provided.` };
            }
            if (!Array.isArray(pairRec.items) || pairRec.items.length === 0) {
                return { valid: false, message: `data.pages[${pg}].pairs[${pr}].items is required and must be a non-empty array.` };
            }
            for (let it = 0; it < pairRec.items.length; it++) {
                const itemRes = validateTextOptionalAudio(
                    pairRec.items[it],
                    `data.pages[${pg}].pairs[${pr}].items[${it}]`,
                );
                if (!itemRes.valid) return itemRes;
            }
        }
    }
    return { valid: true };
}

// ─── NOTE-COLUMNS validator ───────────────────────────────────────────────────
function validateNoteColumnsData(data: Record<string, unknown>): ValidationResult {
    if (data.tag !== undefined && (typeof data.tag !== 'string' || data.tag.trim() === '')) {
        return { valid: false, message: 'data.tag must be a non-empty string when provided.' };
    }
    if (data.heading !== undefined && (typeof data.heading !== 'string' || data.heading.trim() === '')) {
        return { valid: false, message: 'data.heading must be a non-empty string when provided.' };
    }
    if (!Array.isArray(data.columns) || data.columns.length === 0) {
        return { valid: false, message: 'data.columns is required and must be a non-empty array.' };
    }
    for (let c = 0; c < data.columns.length; c++) {
        const col = data.columns[c];
        if (typeof col !== 'object' || col === null) {
            return { valid: false, message: `data.columns[${c}] must be an object.` };
        }
        const colRec = col as Record<string, unknown>;
        if (colRec.heading !== undefined && (typeof colRec.heading !== 'string' || colRec.heading.trim() === '')) {
            return { valid: false, message: `data.columns[${c}].heading must be a non-empty string when provided.` };
        }
        if (colRec.numbered !== undefined && typeof colRec.numbered !== 'boolean') {
            return { valid: false, message: `data.columns[${c}].numbered must be a boolean when provided.` };
        }
        if (!Array.isArray(colRec.items) || colRec.items.length === 0) {
            return { valid: false, message: `data.columns[${c}].items is required and must be a non-empty array of strings.` };
        }
        for (let i = 0; i < colRec.items.length; i++) {
            if (typeof colRec.items[i] !== 'string' || (colRec.items[i] as string).trim() === '') {
                return { valid: false, message: `data.columns[${c}].items[${i}] must be a non-empty string.` };
            }
        }
    }
    return { valid: true };
}

// ─── TILE-GROUPS validator ────────────────────────────────────────────────────
function validateTileGroupsData(data: Record<string, unknown>): ValidationResult {
    for (const field of ['kind', 'heading'] as const) {
        if (data[field] !== undefined && (typeof data[field] !== 'string' || (data[field] as string).trim() === '')) {
            return { valid: false, message: `data.${field} must be a non-empty string when provided.` };
        }
    }
    if (!Array.isArray(data.groups) || data.groups.length === 0) {
        return { valid: false, message: 'data.groups is required and must be a non-empty array.' };
    }
    for (let g = 0; g < data.groups.length; g++) {
        const group = data.groups[g];
        if (typeof group !== 'object' || group === null) {
            return { valid: false, message: `data.groups[${g}] must be an object.` };
        }
        const rec = group as Record<string, unknown>;
        if (rec.label !== undefined && (typeof rec.label !== 'string' || rec.label.trim() === '')) {
            return { valid: false, message: `data.groups[${g}].label must be a non-empty string when provided.` };
        }
        if (!Array.isArray(rec.items) || rec.items.length === 0) {
            return { valid: false, message: `data.groups[${g}].items is required and must be a non-empty array.` };
        }
        for (let i = 0; i < rec.items.length; i++) {
            const itemRes = validateTextOptionalAudio(rec.items[i], `data.groups[${g}].items[${i}]`);
            if (!itemRes.valid) return itemRes;
        }
    }
    return { valid: true };
}

// ─── SYLLABLE-WORD-PAIRS validator ────────────────────────────────────────────
function validateSyllableWordPairsData(data: Record<string, unknown>): ValidationResult {
    for (const field of ['heading', 'syllableLabel', 'wordLabel'] as const) {
        if (data[field] !== undefined && (typeof data[field] !== 'string' || (data[field] as string).trim() === '')) {
            return { valid: false, message: `data.${field} must be a non-empty string when provided.` };
        }
    }
    if (data.table !== undefined && typeof data.table !== 'boolean') {
        return { valid: false, message: 'data.table must be a boolean when provided.' };
    }
    if (!Array.isArray(data.pairs) || data.pairs.length === 0) {
        return { valid: false, message: 'data.pairs is required and must be a non-empty array.' };
    }
    for (let p = 0; p < data.pairs.length; p++) {
        const pair = data.pairs[p];
        if (typeof pair !== 'object' || pair === null) {
            return { valid: false, message: `data.pairs[${p}] must be an object.` };
        }
        const rec = pair as Record<string, unknown>;
        const sylRes = validateTextOptionalAudio(rec.syllable, `data.pairs[${p}].syllable`);
        if (!sylRes.valid) return sylRes;
        const wordRes = validateTextOptionalAudio(rec.word, `data.pairs[${p}].word`);
        if (!wordRes.valid) return wordRes;
    }
    return { valid: true };
}

function validateTextOptionalAudio(item: unknown, path: string): ValidationResult {
    if (typeof item !== 'object' || item === null) {
        return { valid: false, message: `${path} must be an object.` };
    }
    const rec = item as Record<string, unknown>;
    if (typeof rec.text !== 'string' || rec.text.trim() === '') {
        return { valid: false, message: `${path}.text is required and must be a non-empty string.` };
    }
    if (rec.audioUrl !== undefined && (typeof rec.audioUrl !== 'string' || rec.audioUrl.trim() === '')) {
        return { valid: false, message: `${path}.audioUrl must be a non-empty string when provided.` };
    }
    return { valid: true };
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

        const firstLetterRes = validateAudioWordPart(ex.firstLetter, `${path}[${i}].firstLetter`, false);
        if (!firstLetterRes.valid) return firstLetterRes;

        const targetLetterRes = validateAudioWordPart(ex.targetLetter, `${path}[${i}].targetLetter`, false);
        if (!targetLetterRes.valid) return targetLetterRes;

        const blendedRes = validateAudioWordPart(ex.blendedPart, `${path}[${i}].blendedPart`, false);
        if (!blendedRes.valid) return blendedRes;

        const remainingRes = validateAudioWordPart(ex.remainingLetter, `${path}[${i}].remainingLetter`, false);
        if (!remainingRes.valid) return remainingRes;

        const fullWordRes = validateAudioWordPart(ex.fullWord, `${path}[${i}].fullWord`, false);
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

    if (data.description !== undefined && (typeof data.description !== 'string' || data.description.trim() === '')) {
        return { valid: false, message: 'data.description must be a non-empty string when provided.' };
    }

    if (data.heading !== undefined && (typeof data.heading !== 'string' || data.heading.trim() === '')) {
        return { valid: false, message: 'data.heading must be a non-empty string when provided.' };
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

        if (record.audioUrl !== undefined && (typeof record.audioUrl !== 'string' || record.audioUrl.trim() === '')) {
            return {
                valid: false,
                message: `data.items[${i}].audioUrl must be a non-empty string when provided.`,
            };
        }
    }

    return { valid: true };
}

// ─── LETTER-CARDS validator ───────────────────────────────────────────────────
function validateLetterCardsData(data: Record<string, unknown>): ValidationResult {
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim() === '')) {
        return { valid: false, message: 'data.title must be a non-empty string when provided.' };
    }
    if (!Array.isArray(data.items) || data.items.length === 0) {
        return { valid: false, message: 'data.items is required and must be a non-empty array.' };
    }

    for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];
        if (typeof item !== 'object' || item === null || Array.isArray(item)) {
            return { valid: false, message: `data.items[${i}] must be an object.` };
        }
        const rec = item as Record<string, unknown>;
        if (typeof rec.text !== 'string' || rec.text.trim() === '') {
            return { valid: false, message: `data.items[${i}].text is required and must be a non-empty string.` };
        }
        if (rec.audioUrl !== undefined && (typeof rec.audioUrl !== 'string' || rec.audioUrl.trim() === '')) {
            return { valid: false, message: `data.items[${i}].audioUrl must be a non-empty string when provided.` };
        }
        if (rec.labelAr !== undefined) {
            if (typeof rec.labelAr !== 'string' || rec.labelAr.trim() === '') {
                return { valid: false, message: `data.items[${i}].labelAr must be a non-empty string when provided.` };
            }
            if (!isArabicText(rec.labelAr)) {
                return { valid: false, message: `data.items[${i}].labelAr must contain Arabic text only.` };
            }
        }
        if (rec.labelEn !== undefined) {
            if (typeof rec.labelEn !== 'string' || rec.labelEn.trim() === '') {
                return { valid: false, message: `data.items[${i}].labelEn must be a non-empty string when provided.` };
            }
            if (!isEnglishText(rec.labelEn)) {
                return { valid: false, message: `data.items[${i}].labelEn must contain English text only.` };
            }
        }
        if (rec.isCurrent !== undefined && typeof rec.isCurrent !== 'boolean') {
            return { valid: false, message: `data.items[${i}].isCurrent must be a boolean when provided.` };
        }
    }

    return { valid: true };
}

// ─── ARCH-LETTER validator ────────────────────────────────────────────────────
function validateArchLetterData(data: Record<string, unknown>): ValidationResult {
    if (typeof data.text !== 'string' || data.text.trim() === '') {
        return { valid: false, message: 'data.text is required and must be a non-empty string.' };
    }
    if (data.audioUrl !== undefined && (typeof data.audioUrl !== 'string' || data.audioUrl.trim() === '')) {
        return { valid: false, message: 'data.audioUrl must be a non-empty string when provided.' };
    }
    return { valid: true };
}

// ─── PICTURE-WORD validator ───────────────────────────────────────────────────
function validatePictureWordData(data: Record<string, unknown>): ValidationResult {
    if (typeof data.text !== 'string' || data.text.trim() === '') {
        return { valid: false, message: 'data.text is required and must be a non-empty string.' };
    }
    if (data.audioUrl !== undefined && (typeof data.audioUrl !== 'string' || data.audioUrl.trim() === '')) {
        return { valid: false, message: 'data.audioUrl must be a non-empty string when provided.' };
    }
    if (data.imageUrl !== undefined && (typeof data.imageUrl !== 'string' || data.imageUrl.trim() === '')) {
        return { valid: false, message: 'data.imageUrl must be a non-empty string when provided.' };
    }
    if (data.position !== undefined) {
        if (typeof data.position !== 'string' || !VALID_LETTER_POSITIONS.has(data.position.trim().toUpperCase())) {
            return {
                valid: false,
                message: 'data.position must be one of: START, MIDDLE, END.',
            };
        }
    }
    return { valid: true };
}

// ─── LETTER-TRAIN validator ───────────────────────────────────────────────────
function validateLetterTrainData(data: Record<string, unknown>): ValidationResult {
    if (!Array.isArray(data.items) || data.items.length === 0) {
        return { valid: false, message: 'data.items is required and must be a non-empty array.' };
    }

    for (let i = 0; i < data.items.length; i++) {
        const item = data.items[i];
        if (typeof item !== 'object' || item === null || Array.isArray(item)) {
            return { valid: false, message: `data.items[${i}] must be an object.` };
        }
        const rec = item as Record<string, unknown>;
        if (typeof rec.text !== 'string' || rec.text.trim() === '') {
            return { valid: false, message: `data.items[${i}].text is required and must be a non-empty string.` };
        }
        if (rec.audioUrl !== undefined && (typeof rec.audioUrl !== 'string' || rec.audioUrl.trim() === '')) {
            return { valid: false, message: `data.items[${i}].audioUrl must be a non-empty string when provided.` };
        }
        if (rec.position !== undefined) {
            if (typeof rec.position !== 'string' || !VALID_LETTER_POSITIONS.has(rec.position.trim().toUpperCase())) {
                return {
                    valid: false,
                    message: `data.items[${i}].position must be one of: START, MIDDLE, END.`,
                };
            }
        }
    }

    return { valid: true };
}
