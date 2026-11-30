import { StepLayoutType } from '../enums/step.enum.js';
import {
    GridLayoutData,
    LetterFormsWordBuilderData,
    RuleExplanationTransformationData,
    PhonicsEquationsData,
    SentenceListData,
    ChairsRuleTransformationData,
    NotebookPairsGridData,
} from './step-layout.types.js';

// ─── Sample data per layoutType ───────────────────────────────────────────────
// Use these in seed scripts, documentation, or Postman examples.

const gridSample: GridLayoutData = {
    items: [
        { text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza.mp3' },
        { text: 'هـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ha.mp3' },
        { text: 'ع', audioUrl: 'https://cdn.alwadih.com/audio/letters/ayn.mp3' },
        { text: 'ح', audioUrl: 'https://cdn.alwadih.com/audio/letters/ha2.mp3' },
        { text: 'غ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ghayn.mp3' },
        { text: 'خ', audioUrl: 'https://cdn.alwadih.com/audio/letters/kha.mp3' },
    ],
};

const letterFormsWordBuilderSample: LetterFormsWordBuilderData = {
    title: 'تدريب على تهجي الكلمات',
    sections: [
        {
            title: 'أشكال الحروف',
            letterForms: [
                { text: 'إِ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_kasra.mp3', isTarget: false },
                { text: 'ـئِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_medial.mp3', isTarget: true },
                { text: 'ـئـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_nabra.mp3', isTarget: false },
                { text: 'ـئِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_nabra2.mp3', isTarget: false },
                { text: 'ـئ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_final.mp3', isTarget: false },
            ],
            examples: [
                {
                    firstLetter: { text: 'يَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ya.mp3' },
                    targetLetter: { text: 'ـشَـ' },
                    blendedPart: { text: 'يَشَـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/yasha.mp3' },
                    remainingLetter: { text: 'إِ' },
                    fullWord: { text: 'يَشَإِ', audioUrl: 'https://cdn.alwadih.com/audio/words/yasha_i.mp3' },
                },
                {
                    firstLetter: { text: 'يَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ya.mp3' },
                    targetLetter: { text: 'ـئِـ' },
                    blendedPart: { text: 'يَئِـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/ya_i.mp3' },
                    remainingLetter: { text: 'سَ' },
                    fullWord: { text: 'يَئِسَ', audioUrl: 'https://cdn.alwadih.com/audio/words/ya_isa.mp3' },
                },
                {
                    firstLetter: { text: 'نَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/na.mp3' },
                    targetLetter: { text: 'ـبَـ' },
                    blendedPart: { text: 'نَبَـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/naba.mp3' },
                    remainingLetter: { text: 'إِ' },
                    fullWord: { text: 'نَبَإِ', audioUrl: 'https://cdn.alwadih.com/audio/words/naba_i.mp3' },
                },
            ],
        },
        {
            title: 'أشكال الحروف',
            letterForms: [
                { text: 'بِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ba_initial.mp3', isTarget: false },
                { text: 'ـبِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ba_medial.mp3', isTarget: true },
                { text: 'ـبِ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ba_final.mp3', isTarget: false },
            ],
            examples: [
                {
                    firstLetter: { text: 'تَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ta.mp3' },
                    targetLetter: { text: 'ـبِـ' },
                    blendedPart: { text: 'تَبِـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/tabi.mp3' },
                    remainingLetter: { text: 'عَ' },
                    fullWord: { text: 'تَبِعَ', audioUrl: 'https://cdn.alwadih.com/audio/words/tabia.mp3' },
                },
                {
                    firstLetter: { text: 'حَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ha.mp3' },
                    targetLetter: { text: 'ـبِـ' },
                    blendedPart: { text: 'حَبِـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/habi.mp3' },
                    remainingLetter: { text: 'طَ' },
                    fullWord: { text: 'حَبِطَ', audioUrl: 'https://cdn.alwadih.com/audio/words/habita.mp3' },
                },
            ],
        },
    ],
};

const ruleExplanationTransformationSample: RuleExplanationTransformationData = {
    title: 'قاعدة المد بالألف',
    rule: {
        title: 'المد',
        definition: 'هو إطالة الصوت بأحد أحرف المد',
        letters: [
            { text: 'ا', isActive: true },
            { text: 'ى', isActive: false },
            { text: 'و', isActive: false },
        ],
    },
    conditions: {
        title: 'شروط المد بالألف',
        items: [
            'خالي من الحركات',
            'يسبقه حرف مفتوح',
            'لا يأتي ألف المد في أول الكلام لأنه حرف ساكن والعرب لا تبدأ بالساكن',
        ],
    },
    quickPairs: [
        { short: 'أَ', long: 'ءَا' },
        { short: 'بَ', long: 'بَا' },
        { short: 'تَ', long: 'تَا' },
        { short: 'ثَ', long: 'ثَا' },
        { short: 'جَ', long: 'جَا' },
        { short: 'حَ', long: 'حَا' },
    ],
    transformationTable: [
        { shortSound: 'ءَ أَنَا', maddLetter: 'ا', longSound: 'ءَا' },
        { shortSound: 'ءَ أَدْعُو', maddLetter: 'ا', longSound: 'ءَا' },
        { shortSound: 'بَ', maddLetter: 'ا', longSound: 'بَا' },
        { shortSound: 'تَ', maddLetter: 'ا', longSound: 'تَا' },
        { shortSound: 'ثَ', maddLetter: 'ا', longSound: 'ثَا' },
    ],
};

const phonicsEquationsSample: PhonicsEquationsData = {
    title: 'أمثلة الكلمات',
    category: 'words',
    items: [
        {
            parts: [
                { text: 'ءَ', isHighlighted: false },
                { text: 'ا', isHighlighted: false },
                { text: 'خَرَ', isHighlighted: true },
            ],
            result: 'ءَاخَرَ',
            audioUrl: 'https://cdn.alwadih.com/audio/words/aakhara.mp3',
        },
        {
            parts: [
                { text: 'ءَ', isHighlighted: false },
                { text: 'ا', isHighlighted: false },
                { text: 'يَاتُ', isHighlighted: true },
            ],
            result: 'ءَايَاتُ',
            audioUrl: 'https://cdn.alwadih.com/audio/words/aayaatu.mp3',
        },
    ],
};

const sentenceListSample: SentenceListData = {
    title: 'أمثلة الجُمل',
    category: 'sentences',
    items: [
        {
            text: 'تَابَ وَ آمَنَ وَ عَمِلَ',
            reference: 'الفرقان - 70',
            audioUrl: 'https://cdn.alwadih.com/audio/sentences/furqan_70.mp3',
        },
        {
            text: 'وَ ثُلَثَ وَ رُبُعَ',
            reference: 'النساء - 3',
            audioUrl: 'https://cdn.alwadih.com/audio/sentences/nisaa_3.mp3',
        },
        {
            text: 'كَمَثَلِ ءَادَمَ',
            reference: 'آل عمران - 59',
            audioUrl: 'https://cdn.alwadih.com/audio/sentences/al_imran_59.mp3',
        },
    ],
};

const chairsRuleTransformationSample: ChairsRuleTransformationData = {
    title: 'كراسي المد بالألف',
    rule: {
        title: 'كراسي المد بالألف',
        definition: 'أشكال كراسي المد بالألف',
        chairs: [
            { text: 'ـا', color: 'grey' },
            { text: 'ىٰ', color: 'pink' },
            { text: 'وٰ', color: 'green' },
        ],
    },
    note: {
        title: 'كراسي الألف',
        items: [
            'لا نقرأ الكرسي،',
            'نقرأ المد الذي عليه',
        ],
    },
    table: [
        { chair: 'ـا', maddLetter: 'ا', spokenParts: ['بَ', 'نَا', 'هَا'], writtenWord: 'بَنَاهَا' },
        { chair: 'ـا', maddLetter: 'ا', spokenParts: ['ءَا', 'تَا', 'نَا'], writtenWord: 'ءَاتَانَا' },
        { chair: 'ىٰ', maddLetter: 'ا', spokenParts: ['إِ', 'لَا'], writtenWord: 'إِلَىٰ' },
        { chair: 'ىٰ', maddLetter: 'ا', spokenParts: ['لَ', 'ظَا'], writtenWord: 'لَظَىٰ' },
        { chair: 'وٰ', maddLetter: 'ا', spokenParts: ['صَ', 'لَا', 'ةِ'], writtenWord: 'صَلَوٰةِ' },
    ],
};

const notebookPairsGridSample: NotebookPairsGridData = {
    title: 'ما هي الحروف الناقصة؟',
    notebooks: [
        {
            id: 1,
            pairs: [
                { short: 'أَ', long: 'ءَا', isMissing: false },
                { short: 'بَ', long: 'بَا', isMissing: true },
                { short: 'تَ', long: 'تَا', isMissing: false },
            ],
        },
    ],
};

export const stepLayoutSamples: Record<
    StepLayoutType,
    | GridLayoutData
    | LetterFormsWordBuilderData
    | RuleExplanationTransformationData
    | PhonicsEquationsData
    | SentenceListData
    | ChairsRuleTransformationData
    | NotebookPairsGridData
> = {
    [StepLayoutType.GRID_2]: gridSample,
    [StepLayoutType.GRID_4]: gridSample,
    [StepLayoutType.GRID_5]: gridSample,
    [StepLayoutType.LETTER_FORMS_WORD_BUILDER]: letterFormsWordBuilderSample,
    [StepLayoutType.RULE_EXPLANATION_TRANSFORMATION]: ruleExplanationTransformationSample,
    [StepLayoutType.PHONICS_EQUATIONS]: phonicsEquationsSample,
    [StepLayoutType.SENTENCE_LIST]: sentenceListSample,
    [StepLayoutType.CHAIRS_RULE_TRANSFORMATION]: chairsRuleTransformationSample,
    [StepLayoutType.NOTEBOOK_PAIRS_GRID]: notebookPairsGridSample,
};
