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

// ─── Rule Explanation & Transformation ─────────────────────────────────────────
// Used by: RULE-EXPLANATION-TRANSFORMATION
// Displays rule definition card, conditions card, quick pairs grid, and transformation phonics table.

export interface RuleLetterIndicator {
    text: string;
    isActive?: boolean;
}

export interface RuleDefinitionBox {
    title: string;
    definition: string;
    letters: RuleLetterIndicator[];
}

export interface RuleConditionsBox {
    title: string;
    items: string[];
}

export interface QuickPairItem {
    short: string;
    long: string;
    audioUrl?: string;
}

export interface TransformationTableRow {
    shortSound: string;
    maddLetter: string;
    longSound: string;
    audioUrl?: string;
}

export interface RuleExplanationTransformationData {
    title?: string;
    subtitle?: string;
    rule: RuleDefinitionBox;
    conditions: RuleConditionsBox;
    quickPairs: QuickPairItem[];
    transformationTable: TransformationTableRow[];
}

// ─── Phonics Equations ───────────────────────────────────────────────────────
// Used by: PHONICS-EQUATIONS
// Displays word building / phonics synthesis equations with parts [part1] + [part2] => result.

export interface PhonicsEquationPart {
    text: string;
    isHighlighted?: boolean;
}

export interface PhonicsEquationItem {
    parts: PhonicsEquationPart[];
    result: string;
    audioUrl?: string;
}

export interface PhonicsEquationsData {
    title?: string;
    category?: string;
    items: PhonicsEquationItem[];
}

// ─── Sentence List ───────────────────────────────────────────────────────────
// Used by: SENTENCE-LIST
// Displays Quranic verses or practice sentences with optional reference and audio.

export interface SentenceItem {
    text: string;
    reference?: string;
    audioUrl?: string;
}

export interface SentenceListData {
    title?: string;
    category?: string;
    items: SentenceItem[];
}

// ─── Chairs Rule & Transformation ─────────────────────────────────────────────
// Used by: CHAIRS-RULE-TRANSFORMATION
// Displays chairs rule definition card, note card, and 4-column transformation table (chair, madd, spoken, written).

export interface ChairBadge {
    text: string;
    color?: string;
}

export interface ChairsRuleBox {
    title: string;
    definition: string;
    chairs: ChairBadge[];
}

export interface ChairsNoteBox {
    title: string;
    items: string[];
}

export interface ChairsTableRow {
    chair: string;
    maddLetter: string;
    spokenParts: string[];
    writtenWord: string;
    audioUrl?: string;
}

export interface ChairsRuleTransformationData {
    title?: string;
    subtitle?: string;
    rule: ChairsRuleBox;
    note: ChairsNoteBox;
    table: ChairsTableRow[];
}

// ─── Notebook Pairs Grid ──────────────────────────────────────────────────────
// Used by: NOTEBOOK-PAIRS-GRID
// Displays notebook/spiral cards with letter pairs (short vs long sound) including missing placeholder pairs (؟ ؟).

export interface NotebookPairItem {
    short: string;
    long: string;
    isMissing?: boolean;
    audioUrl?: string;
}

export interface NotebookCard {
    id?: number;
    pairs: NotebookPairItem[];
}

export interface NotebookPairsGridData {
    title?: string;
    subtitle?: string;
    notebooks: NotebookCard[];
}

// ─── Discriminated union of ALL layout data shapes ───────────────────────────
// Add new members here when a new layoutType is introduced.
export type StepLayoutData =
    | { layoutType: StepLayoutType.GRID_2; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_4; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_5; data: GridLayoutData }
    | { layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER; data: LetterFormsWordBuilderData }
    | { layoutType: StepLayoutType.RULE_EXPLANATION_TRANSFORMATION; data: RuleExplanationTransformationData }
    | { layoutType: StepLayoutType.PHONICS_EQUATIONS; data: PhonicsEquationsData }
    | { layoutType: StepLayoutType.SENTENCE_LIST; data: SentenceListData }
    | { layoutType: StepLayoutType.CHAIRS_RULE_TRANSFORMATION; data: ChairsRuleTransformationData }
    | { layoutType: StepLayoutType.NOTEBOOK_PAIRS_GRID; data: NotebookPairsGridData };
