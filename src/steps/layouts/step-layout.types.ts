import { StepLayoutType } from '../enums/step.enum.js';

// ─── Grid Item ────────────────────────────────────────────────────────────────
// Used by: GRID-2 | GRID-3 | GRID-4 | GRID-5
export interface GridItem {
    text: string;
    audioUrl?: string;
}

export type GridLayoutData = {
    title?: string;
    subtitle?: string;
    heading?: string;
    description?: string;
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
    firstLetter: { text: string; audioUrl?: string };
    targetLetter: { text: string; audioUrl?: string };
    blendedPart: { text: string; audioUrl?: string };
    remainingLetter: { text: string; audioUrl?: string };
    fullWord: { text: string; audioUrl?: string };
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

// ─── Rule Card ───────────────────────────────────────────────────────────────
// Used by: RULE-CARD
export interface RuleCardLetter {
    text: string;
    audioUrl?: string;
}

export interface RuleCardFactItem {
    text: string;
    tone?: 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';
}

export interface RuleCardPointItem {
    label?: string;
    marker?: string;
    text: string;
    example?: string;
}

export interface RuleCardData {
    kind?: string;
    tag?: string;
    term?: string;
    definition?: string;
    hangingPoints?: boolean;
    letters?: RuleCardLetter[];
    facts?: RuleCardFactItem[];
    points?: RuleCardPointItem[];
}

// ─── Numbered Notes ──────────────────────────────────────────────────────────
// Used by: NUMBERED-NOTES
export interface NumberedNotesData {
    heading?: string;
    numbered?: boolean;
    items: string[];
}

// ─── Banner ──────────────────────────────────────────────────────────────────
// Used by: BANNER
export enum BannerVariant {
    DESCRIPTION_ONLY = 'DESCRIPTION_ONLY',
    DESCRIPTION_MESSAGE = 'DESCRIPTION_MESSAGE',
    MESSAGE_ONLY = 'MESSAGE_ONLY',
    SOUND_ONLY = 'SOUND_ONLY',
    SOUND_WITH_DESCRIPTION = 'SOUND_WITH_DESCRIPTION',
}

export interface BannerData {
    type?: string;
    variant?: BannerVariant;
    descriptionAr?: string;
    descriptionEn?: string;
    messageAr?: string;
    messageEn?: string;
    labelAr?: string;
    labelEn?: string;
    audioUrl?: string;
}

// ─── Transform Table ─────────────────────────────────────────────────────────
// Used by: TRANSFORM-TABLE
export interface TransformTableTextCell {
    text: string;
    audioUrl?: string;
    isTarget?: boolean;
}

export interface TransformTablePartsCell {
    parts: Array<{ text: string; audioUrl?: string }>;
    isTarget?: boolean;
}

export type TransformTableCell = TransformTableTextCell | TransformTablePartsCell;

export interface TransformTableRow {
    cells: TransformTableCell[];
}

export interface TransformTableData {
    title?: string;
    heading?: string;
    description?: string;
    caption?: string;
    arrows?: boolean;
    resultColumn?: number;
    columns: string[];
    rows: TransformTableRow[];
}

// ─── Parts to Word ───────────────────────────────────────────────────────────
// Used by: PARTS-TO-WORD
export interface WordPartItem {
    text: string;
    audioUrl?: string;
    isHighlighted?: boolean;
}

export interface PartsToWordEntry {
    parts: WordPartItem[];
    word: WordPartItem;
}

export interface PartsToWordData {
    words: PartsToWordEntry[];
}

// ─── Quran Examples ──────────────────────────────────────────────────────────
// Used by: QURAN-EXAMPLES
export interface QuranExampleItem {
    text: string;
    surah: number;
    ayah: number;
    target?: string;
    audioUrl?: string;
}

export interface QuranExamplesData {
    title?: string;
    heading?: string;
    examples: QuranExampleItem[];
}

// ─── Notebook Pairs ──────────────────────────────────────────────────────────
// Used by: NOTEBOOK-PAIRS
export interface NotebookPairEntry {
    items: Array<{ text: string; audioUrl?: string }>;
    hidden?: boolean;
}

export interface NotebookPage {
    pairs: NotebookPairEntry[];
}

export interface NotebookPairsData {
    heading?: string;
    revealLabel?: string;
    pages: NotebookPage[];
}

// ─── Note Columns ────────────────────────────────────────────────────────────
// Used by: NOTE-COLUMNS
export interface NoteColumnItem {
    heading?: string;
    numbered?: boolean;
    items: string[];
}

export interface NoteColumnsData {
    tag?: string;
    heading?: string;
    columns: NoteColumnItem[];
}

// ─── Tile Groups ─────────────────────────────────────────────────────────────
// Used by: TILE-GROUPS
export interface TileGroupItem {
    label?: string;
    items: Array<{ text: string; audioUrl?: string }>;
}

export interface TileGroupsData {
    kind?: string;
    heading?: string;
    groups: TileGroupItem[];
}

// ─── Syllable Word Pairs ─────────────────────────────────────────────────────
// Used by: SYLLABLE-WORD-PAIRS
export interface SyllableWordPairEntry {
    syllable: { text: string; audioUrl?: string };
    word: { text: string; audioUrl?: string };
}

export interface SyllableWordPairsData {
    heading?: string;
    syllableLabel?: string;
    wordLabel?: string;
    table?: boolean;
    pairs: SyllableWordPairEntry[];
}

// ─── Part 1 Alphabet Layouts ─────────────────────────────────────────────────
export type LetterPosition = 'START' | 'MIDDLE' | 'END';

export interface LetterCardItem {
    text: string;
    audioUrl?: string;
    labelAr?: string;
    labelEn?: string;
    isCurrent?: boolean;
}

export interface LetterCardsData {
    title?: string;
    items: LetterCardItem[];
}

export interface ArchLetterData {
    text: string;
    audioUrl?: string;
}

export interface PictureWordData {
    text: string;
    audioUrl?: string;
    imageUrl?: string;
    position?: LetterPosition;
}

export interface LetterTrainItem {
    text: string;
    audioUrl?: string;
    position?: LetterPosition;
}

export interface LetterTrainData {
    items: LetterTrainItem[];
}

// ─── Blocks (Composite Layout) ───────────────────────────────────────────────
// Used by: BLOCKS
export interface StepBlockItem {
    layoutType: StepLayoutType;
    heading?: string;
    tabNameAr?: string;
    tabNameEn?: string;
    data: Record<string, unknown>;
}

export interface BlocksLayoutData {
    blocks: StepBlockItem[];
}

// ─── Discriminated union of ALL layout data shapes ───────────────────────────
export type StepLayoutData =
    | { layoutType: StepLayoutType.GRID_2; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_3; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_4; data: GridLayoutData }
    | { layoutType: StepLayoutType.GRID_5; data: GridLayoutData }
    | { layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER; data: LetterFormsWordBuilderData }
    | { layoutType: StepLayoutType.RULE_CARD; data: RuleCardData }
    | { layoutType: StepLayoutType.NUMBERED_NOTES; data: NumberedNotesData }
    | { layoutType: StepLayoutType.BANNER; data: BannerData }
    | { layoutType: StepLayoutType.TRANSFORM_TABLE; data: TransformTableData }
    | { layoutType: StepLayoutType.PARTS_TO_WORD; data: PartsToWordData }
    | { layoutType: StepLayoutType.QURAN_EXAMPLES; data: QuranExamplesData }
    | { layoutType: StepLayoutType.NOTEBOOK_PAIRS; data: NotebookPairsData }
    | { layoutType: StepLayoutType.NOTE_COLUMNS; data: NoteColumnsData }
    | { layoutType: StepLayoutType.TILE_GROUPS; data: TileGroupsData }
    | { layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS; data: SyllableWordPairsData }
    | { layoutType: StepLayoutType.LETTER_CARDS; data: LetterCardsData }
    | { layoutType: StepLayoutType.ARCH_LETTER; data: ArchLetterData }
    | { layoutType: StepLayoutType.PICTURE_WORD; data: PictureWordData }
    | { layoutType: StepLayoutType.LETTER_TRAIN; data: LetterTrainData }
    | { layoutType: StepLayoutType.BLOCKS; data: BlocksLayoutData };
