import { StepLayoutType } from '../enums/step.enum.js';

// ─── Grid Item ────────────────────────────────────────────────────────────────
// Used by: GRID-2 | GRID-3 | GRID-4 | GRID-5
export interface GridItem {
    /** Arabic letter or syllable to display */
    text: string;
    /** URL of the audio clip for this letter on the external audio server */
    audioUrl: string;
}

export type GridLayoutData = {
    /** Optional title to display above grid */
    title?: string;
    /** Optional subtitle */
    subtitle?: string;
    items: GridItem[];
};

// ─── Letter Forms & Word Builder ─────────────────────────────────────────────
// Used by: LETTER-FORMS-WORD-BUILDER
export interface LetterFormItem {
    text: string;
    audioUrl?: string;
    isTarget?: boolean;
}

export interface WordBuilderExample {
    firstLetter: {
        text: string;
        audioUrl: string;
    };
    targetLetter: {
        text: string;
        audioUrl?: string;
    };
    blendedPart: {
        text: string;
        audioUrl: string;
    };
    remainingLetter: {
        text: string;
        audioUrl?: string;
    };
    fullWord: {
        text: string;
        audioUrl: string;
    };
}

export interface LetterFormsWordBuilderSection {
    title?: string;
    letterForms: LetterFormItem[];
    examples: WordBuilderExample[];
}

export interface LetterFormsWordBuilderData {
    title?: string;
    subtitle?: string;
    sections?: LetterFormsWordBuilderSection[];
    letterForms?: LetterFormItem[];
    examples?: WordBuilderExample[];
}

// ─── Upcoming / Flexible Layout Data Shapes ───────────────────────────────────
// Detailed strict schemas for these layouts will be refined in the next stage.
export type RuleCardData = Record<string, unknown>;
export type NumberedNotesData = Record<string, unknown>;
export type TransformTableData = Record<string, unknown>;
export type PartsToWordData = Record<string, unknown>;

// ─── Discriminated union of ALL 9 layout data shapes ─────────────────────────
export type StepLayoutData =
    | { layoutType: StepLayoutType.GRID_2; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_3; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_4; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_5; data: GridLayoutData }
    | { layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER; data: LetterFormsWordBuilderData }
    | { layoutType: StepLayoutType.RULE_CARD; data: RuleCardData }
    | { layoutType: StepLayoutType.NUMBERED_NOTES; data: NumberedNotesData }
    | { layoutType: StepLayoutType.TRANSFORM_TABLE; data: TransformTableData }
    | { layoutType: StepLayoutType.PARTS_TO_WORD; data: PartsToWordData };
