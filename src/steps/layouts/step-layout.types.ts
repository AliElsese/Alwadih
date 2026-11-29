import { StepLayoutType } from '../enums/step.enum.js';

// ─── Grid Item ────────────────────────────────────────────────────────────────
// Used by: GRID-2 | GRID-4 | GRID-5
// Each item represents one Arabic letter card shown in the grid.
export interface GridItem {
    /** Arabic letter or syllable to display */
    text: string;
    /** URL of the audio clip for this letter on the external audio server */
    audioUrl: string;
}

export type GridLayoutData = {
    /** Optional title to display above grid, e.g. "تدريب على الحروف المتشابهة" */
    title?: string;
    /** Optional subtitle, e.g. "نطقًا أو كتابةً" */
    subtitle?: string;
    items: GridItem[];
};

// ─── Letter Forms & Word Builder ─────────────────────────────────────────────
// Used by: LETTER-FORMS-WORD-BUILDER
// Displays letter forms in different positions followed by spelling / phonics blending exercises.

export interface LetterFormItem {
    /** Arabic letter or position shape (e.g., بِـ, ـبِـ, ـب) */
    text: string;
    /** Optional audio URL for this letter shape */
    audioUrl?: string;
    /** Whether this position is the target focus of the lesson */
    isTarget?: boolean;
}

export interface WordBuilderExample {
    /** First letter with its individual audio */
    firstLetter: {
        text: string;
        audioUrl: string;
    };
    /** Target letter in position (visual card, e.g., ـبِـ) */
    targetLetter: {
        text: string;
        audioUrl?: string;
    };
    /** Blended two-letter syllable with combined audio (e.g., تَبِـ) */
    blendedPart: {
        text: string;
        audioUrl: string;
    };
    /** Remaining/appended letter (visual card, e.g., عَ) */
    remainingLetter: {
        text: string;
        audioUrl?: string;
    };
    /** Full synthesized word with full pronunciation audio (e.g., تَبِعَ) */
    fullWord: {
        text: string;
        audioUrl: string;
    };
}

export interface LetterFormsWordBuilderSection {
    /** Section title, e.g. "أشكال الحروف" */
    title?: string;
    /** The letter forms shown at the top of the section (e.g. initial, medial, final) */
    letterForms: LetterFormItem[];
    /** The word building / phonics blending exercises for this section */
    examples: WordBuilderExample[];
}

export interface LetterFormsWordBuilderData {
    /** Optional main title, e.g. "تدريب على تهجي الكلمات" */
    title?: string;
    /** Optional subtitle */
    subtitle?: string;
    /** Multi-section layout (e.g. Hamza section + Baa section in Day 1 Step 2) */
    sections?: LetterFormsWordBuilderSection[];
    /** Single-section fallback: letter forms shown at top */
    letterForms?: LetterFormItem[];
    /** Single-section fallback: word building exercises */
    examples?: WordBuilderExample[];
}

// ─── Discriminated union of ALL layout data shapes ───────────────────────────
// Add new members here when a new layoutType is introduced.
export type StepLayoutData =
    | { layoutType: StepLayoutType.GRID_2; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_4; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_5; data: GridLayoutData }
    | { layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER; data: LetterFormsWordBuilderData };
