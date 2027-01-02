import { DayPattern } from '../enums/day-pattern.enum.js';
import { PhaseType } from '../enums/phase-type.enum.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';

export interface DayContentSwaggerExample {
    summary: string;
    description: string;
    value: {
        steps: Array<{
            phaseType: PhaseType;
            layoutType: StepLayoutType;
            order: number;
            tabNameAr?: string;
            tabNameEn?: string;
            data: Record<string, unknown>;
        }>;
    };
}

/**
 * Complete, validated request body examples for POST /days/:dayId/content
 * covering all 7 Part 1 day patterns (used in Swagger UI and Postman).
 */
export const dayContentPatternExamples: Record<DayPattern, DayContentSwaggerExample> = {
    [DayPattern.PATTERN_1]: {
        summary: 'PATTERN_1 (BANNER, GRID-5, LETTER-FORMS-WORD-BUILDER, GRID-2, GRID-4)',
        description: 'Example day content for PATTERN_1 covering LEARNING, EXAMPLES, and TRAINING phases.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'قاعدة الكسر - الحروف الهجائية بحركة الكسر',
                                    descriptionEn: 'Kasrah Rule - Arabic Alphabet with Kasrah',
                                    type: 'letters_grid',
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_5,
                                data: {
                                    title: 'قاعدة الكسر',
                                    items: [
                                        { text: 'إِ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        { text: 'بِ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                        { text: 'جِ', audioUrl: 'asset:assets/ArabicLetters-audio/Jeem/Jeem1.mp3' },
                                        { text: 'دِ', audioUrl: 'asset:assets/ArabicLetters-audio/Daal/Daal1.mp3' },
                                        { text: 'هِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3' },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'تدريب على تهجي الكلمات وأشكال الحروف',
                                    descriptionEn: 'Word spelling and letter forms training',
                                    type: 'word_builder',
                                },
                            },
                            {
                                layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER,
                                data: {
                                    title: 'تدريب على تهجي الكلمات',
                                    sections: [
                                        {
                                            title: 'أشكال الحروف',
                                            letterForms: [
                                                { text: 'بِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3', isTarget: false },
                                                { text: 'ـبِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3', isTarget: true },
                                                { text: 'ـبِ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3', isTarget: false },
                                            ],
                                            examples: [
                                                {
                                                    firstLetter: { text: 'تَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                                                    targetLetter: { text: 'ـبِـ' },
                                                    blendedPart: { text: 'تَبِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                                                    remainingLetter: { text: 'عَ' },
                                                    fullWord: { text: 'تَبِعَ', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                                                },
                                            ],
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'تدريب على الحروف المتشابهة نطقًا أو كتابةً',
                                    descriptionEn: 'Training on phonetically or visually similar letters',
                                    type: 'grid_practice',
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_2,
                                data: {
                                    title: 'تدريب على الحروف المتشابهة',
                                    subtitle: 'نطقًا أو كتابةً',
                                    items: [
                                        { text: 'بِكِ / بِقِ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                        { text: 'بِدِ / بِضِ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 4,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'تدريب على الحروف المرققة مع الحروف المفخمة',
                                    descriptionEn: 'Training on light vs heavy letters',
                                    type: 'grid_practice',
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_4,
                                data: {
                                    title: 'تدريب على الحروف المرققة مع الحروف المفخمة',
                                    items: [
                                        { text: 'إِخَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        { text: 'إِصَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        { text: 'بِخَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                        { text: 'بِصَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },

    [DayPattern.PATTERN_2]: {
        summary: 'PATTERN_2 (RULE-CARD, NUMBERED-NOTES, GRID-3, BANNER, TRANSFORM-TABLE, PARTS-TO-WORD, QURAN-EXAMPLES)',
        description: 'Example day content for PATTERN_2 with tabbed EXAMPLES steps (Words & Sentences).',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: {
                                    tag: 'القاعدة',
                                    term: 'المد',
                                    definition: 'هو إطالة الصوت بأحد أحرف المد',
                                    letters: [
                                        { text: 'ا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        { text: 'ى', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                                        { text: 'و', audioUrl: 'asset:assets/ArabicLetters-audio/Waa/Waa1.mp3' },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.NUMBERED_NOTES,
                                data: {
                                    heading: 'شروط المد بالألف',
                                    items: [
                                        '**خالي** من **الحركات**',
                                        '**يسبقه** حرف مفتوح',
                                        '**لا يأتي** ألف المد في **أول** الكلام لأنه حرف ساكن والعرب لا تبدأ بالساكن',
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_3,
                                data: {
                                    items: [
                                        { text: 'أَ ءَا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        { text: 'بَـ بَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                        { text: 'تَـ تَا', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'استمع، ولاحظ كيف يطول الصوت مع ألف المد.',
                                    descriptionEn: 'Listen, and notice how the sound gets longer with the madd alif.',
                                    type: 'SOUND',
                                },
                            },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: {
                                    columns: ['صوت قصير', 'ألف المد', 'صوت طويل'],
                                    rows: [
                                        {
                                            cells: [
                                                { text: 'بَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                                { text: 'ا' },
                                                { text: 'بَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                            ],
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'اقرأ، ولاحظ الفرق بين الصوت القصير والصوت الطويل.',
                                    descriptionEn: 'Read, and notice the difference between the short and the long sound.',
                                    type: 'INFO',
                                },
                            },
                            {
                                layoutType: StepLayoutType.PARTS_TO_WORD,
                                data: {
                                    words: [
                                        {
                                            parts: [
                                                { text: 'ءَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                { text: 'ا' },
                                                { text: 'خَرَ', audioUrl: 'asset:assets/ArabicLetters-audio/Khaa/Khaa1.mp3' },
                                            ],
                                            word: { text: 'ءَاخَرَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'اقرأ الآية، ثم اضغط عليها لتراها في المصحف.',
                                    descriptionEn: 'Read the verse, then tap it to see it in the mushaf.',
                                    type: 'INFO',
                                },
                            },
                            {
                                layoutType: StepLayoutType.QURAN_EXAMPLES,
                                data: {
                                    examples: [
                                        {
                                            text: 'تَابَ وَءَامَنَ وَعَمِلَ',
                                            surah: 25,
                                            ayah: 70,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/furqan-70.mp3',
                                        },
                                        {
                                            text: 'كَمَثَلِ ءَادَمَ',
                                            surah: 3,
                                            ayah: 59,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/al-imran-59.mp3',
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },

    [DayPattern.PATTERN_3]: {
        summary: 'PATTERN_3 (RULE-CARD, NUMBERED-NOTES, BANNER, TRANSFORM-TABLE, NOTEBOOK-PAIRS, PARTS-TO-WORD)',
        description: 'Example day content for PATTERN_3 (Alif Madd Chairs + Notebook Pairs).',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: {
                                    tag: 'القاعدة',
                                    term: 'كراسي المد بالألف',
                                    definition: 'أشكال كراسي المد بالألف',
                                    letters: [{ text: 'ـىٰـ' }, { text: 'ىٰ' }, { text: 'وٰ' }],
                                },
                            },
                            {
                                layoutType: StepLayoutType.NUMBERED_NOTES,
                                data: {
                                    heading: 'كراسي الألف',
                                    numbered: false,
                                    items: ['لا نقرأ الكرسي،', 'نقرأ المد الذي عليه'],
                                },
                            },
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'استمع، ولاحظ كيف يطول الصوت مع ألف المد.',
                                    descriptionEn: 'Listen, and notice how the sound gets longer with the madd alif.',
                                    type: 'SOUND',
                                },
                            },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: {
                                    columns: ['الكرسي', 'المد', 'نطقًا', 'كتابة'],
                                    rows: [
                                        {
                                            cells: [
                                                { text: 'ـىٰـ' },
                                                { text: 'ا', isTarget: true },
                                                {
                                                    parts: [
                                                        { text: 'بَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                                        { text: 'ـنَا', audioUrl: 'asset:assets/ArabicLetters-audio/Noon/Noon1.mp3' },
                                                        { text: 'هَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3' },
                                                    ],
                                                },
                                                { text: 'بَنَىٰهَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                            ],
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.PARTS_TO_WORD,
                                data: {
                                    words: [
                                        {
                                            parts: [
                                                { text: 'طَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Taaa/Taaa1.mp3' },
                                                { text: 'ـحَا', audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3' },
                                                { text: 'هَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3', isHighlighted: true },
                                            ],
                                            word: { text: 'طَحَىٰهَا', audioUrl: 'asset:assets/ArabicLetters-audio/Taaa/Taaa1.mp3' },
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.NOTEBOOK_PAIRS,
                                data: {
                                    revealLabel: 'ما هي الحروف الناقصة؟',
                                    pages: [
                                        {
                                            pairs: [
                                                {
                                                    items: [
                                                        { text: 'أَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                        { text: 'ءَا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                    ],
                                                },
                                                {
                                                    items: [
                                                        { text: 'بَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                                        { text: 'بَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                                    ],
                                                    hidden: true,
                                                },
                                            ],
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },

    [DayPattern.PATTERN_4]: {
        summary: 'PATTERN_4 (RULE-CARD, BANNER, NOTEBOOK-PAIRS, TRANSFORM-TABLE, QURAN-EXAMPLES)',
        description: 'Example day content for PATTERN_4 (Yaa Madd + Notebook Pairs + Quran Examples).',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: {
                                    tag: 'القاعدة',
                                    term: 'المد',
                                    definition: 'هو إطالة الصوت بأحد أحرف المد',
                                    letters: [
                                        { text: 'ا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                        { text: 'ى', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                                        { text: 'و', audioUrl: 'asset:assets/ArabicLetters-audio/Waa/Waa1.mp3' },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: { type: 'SOUND' },
                            },
                            {
                                layoutType: StepLayoutType.NOTEBOOK_PAIRS,
                                data: {
                                    heading: 'تمرين: اقرأ الصوت القصير ثم الطويل',
                                    pages: [
                                        {
                                            pairs: [
                                                {
                                                    items: [
                                                        { text: 'إِ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                        { text: 'ئِى', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                    ],
                                                },
                                                {
                                                    items: [
                                                        { text: 'بِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                                        { text: 'بِى', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                                                    ],
                                                },
                                            ],
                                        },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: {
                                    title: 'لاحظ أن: الواو هنا هي كرسي للهمزة',
                                    columns: ['نطقًا', 'كتابة'],
                                    rows: [
                                        {
                                            cells: [
                                                {
                                                    parts: [
                                                        { text: 'هَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3' },
                                                        { text: 'ؤُ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                        { text: 'لَا', audioUrl: 'asset:assets/ArabicLetters-audio/Lam/Lam1.mp3' },
                                                        { text: 'ءِ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                                                    ],
                                                },
                                                { text: 'هَٰٓؤُلَآءِ', audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3' },
                                            ],
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.QURAN_EXAMPLES,
                                data: {
                                    examples: [
                                        {
                                            text: 'قَالَ هَٰٓؤُلَآءِ بَنَاتِىٓ',
                                            surah: 15,
                                            ayah: 71,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/hijr-71.mp3',
                                        },
                                        {
                                            text: 'وَكَفَىٰ بِنَا حَٰسِبِينَ',
                                            surah: 21,
                                            ayah: 47,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/anbiya-47.mp3',
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },

    [DayPattern.PATTERN_5]: {
        summary: 'PATTERN_5 (NUMBERED-NOTES, GRID-3, GRID-2, BANNER)',
        description: 'Example day content for PATTERN_5 (Functions of Yaa + GRID-3 & GRID-2 examples).',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.NUMBERED_NOTES,
                                data: {
                                    heading: 'وظائف حرف الياء',
                                    items: [
                                        'يأتي مد ساكن، خالي من الحركات، يسبقه حرف مكسور مثل (**سِيقَ** ، **قِيلَ**).',
                                        'يأتي كرسي فلا ينطق مثل (**أَتَىٰ** ، **رَأَىٰ** ، **عِيسَىٰ**).',
                                        'يأتي حرف متحرك (**يُـ** ، **يَـ** ، **لِيُرِيَهُ** ، **يُجِيبُ**).',
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'اقرأ، ولاحظ الفرق بين الصوت القصير والصوت الطويل.',
                                    descriptionEn: 'Read, and notice the difference between the short and the long sound.',
                                    type: 'INFO',
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_3,
                                data: {
                                    title: 'أولاً: **( يـ )** يأتي في وسط الكلام',
                                    items: [
                                        { text: 'يُمِ**ي**تُ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                                        { text: 'عَائِذِ**ي**نَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ain/Ain1.mp3' },
                                        { text: 'يُرِ**ي**دُ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_2,
                                data: {
                                    title: 'ثالثًا: الياء المدية **( ـۦ )** وهي ياء مدية ترسم بعد **هاء الضمير**',
                                    items: [
                                        { text: 'وَصَٰحِبَتِهِ**ۦ** وَبَنِيهِ', audioUrl: 'asset:assets/ArabicLetters-audio/Waa/Waa1.mp3' },
                                        { text: 'وَكُتُبِهِ**ۦ**', audioUrl: 'asset:assets/ArabicLetters-audio/Waa/Waa1.mp3' },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },

    [DayPattern.PATTERN_6]: {
        summary: 'PATTERN_6 (BANNER, QURAN-EXAMPLES)',
        description: 'Example day content for PATTERN_6 (Quranic sentence practice with titled QURAN-EXAMPLES).',
        value: {
            steps: [
                {
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'اضغط على الكلمة لتسمعها، ثم ردّدها.',
                                    descriptionEn: 'Tap the word to hear it, then repeat it.',
                                    type: 'INFO',
                                },
                            },
                            {
                                layoutType: StepLayoutType.QURAN_EXAMPLES,
                                data: {
                                    title: 'تدريب على **المد بالياء** في صورة جمل',
                                    examples: [
                                        {
                                            text: '**فِي**هَا مَنَٰفِعُ وَمَشَارِبُۚ',
                                            surah: 36,
                                            ayah: 73,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/yasin-73.mp3',
                                        },
                                        {
                                            text: 'لَنَرَىٰكَ **فِي**نَا',
                                            surah: 11,
                                            ayah: 91,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/hud-91.mp3',
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },

    [DayPattern.PATTERN_7]: {
        summary: 'PATTERN_7 (BANNER, QURAN-EXAMPLES, GRID-4, NOTE-COLUMNS)',
        description: 'Example day content for PATTERN_7 (Functions of Waw with NOTE-COLUMNS, GRID-4, and QURAN-EXAMPLES).',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.NOTE_COLUMNS,
                                data: {
                                    tag: 'الواو',
                                    heading: 'وظائف حرف الواو',
                                    columns: [
                                        {
                                            heading: 'حرف مشكل',
                                            items: [
                                                'عليها فتحة مثل: (**عِوَجَ ، مَوَٰزِينُهُۥ**).',
                                                'تحتها كسرة مثل: (**قَوِىٌّ**).',
                                            ],
                                        },
                                        {
                                            heading: 'مد',
                                            numbered: false,
                                            items: ['ساكن خالي من الحركات يسبقه حرف مضموم', 'مثل:', '(**فَٰكِهُونَ**).'],
                                        },
                                        {
                                            heading: 'كرسي',
                                            items: [
                                                'تكون فوقها ألف صغيرة أو همزة مثل: (**صَلَوٰتَكَ ، فُؤَادُ**).',
                                                'لا تأتي في أول الكلمة.',
                                            ],
                                        },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.GRID_4,
                                data: {
                                    subtitle: 'الواو الصغيرة المدية',
                                    description: 'التي ترسم بين حرفين الأول مضموم، أو الذي يرسم بعد (هاء الضمير) ولم يلحق به همزة، يعتبر مد طبيعي.',
                                    items: [
                                        { text: '**هُۥ**', audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3' },
                                        { text: '**وُۥ**', audioUrl: 'asset:assets/ArabicLetters-audio/Waa/Waa1.mp3' },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: {
                                    descriptionAr: 'اضغط على الكلمة لتسمعها، ثم ردّدها.',
                                    descriptionEn: 'Tap the word to hear it, then repeat it.',
                                    type: 'INFO',
                                },
                            },
                            {
                                layoutType: StepLayoutType.QURAN_EXAMPLES,
                                data: {
                                    title: 'أمثلة قرآنية:',
                                    examples: [
                                        {
                                            text: 'فَيُضَٰعِفَ**هُۥ** لَهُۥ',
                                            surah: 57,
                                            ayah: 11,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/hadid-11.mp3',
                                        },
                                        {
                                            text: 'وَقَتَلَ دَا**وُۥ**دُ جَالُوتَ',
                                            surah: 2,
                                            ayah: 251,
                                            target: 'mushaf',
                                            audioUrl: 'https://cdn.alwadih.org/audio/quran/baqarah-251.mp3',
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_8]: {
        summary: 'PATTERN_8 (RULE-CARD + facts/INFO, BANNER + labelAr/En, TRANSFORM-TABLE, GRID-5, PARTS-TO-WORD, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 8 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: {
                                    tag: 'القاعدة',
                                    term: 'التنوين',
                                    definition: 'هُوَ نُونٌ زَائِدَة، تُنْطَق وَلَا تُكْتَب، سَاكِنَة فِي آخِر الْكَلِمَة.',
                                    facts: [
                                        { text: 'تُنطق', tone: 'POSITIVE' },
                                        { text: 'لا تُكتب', tone: 'NEGATIVE' },
                                        { text: 'في آخر الكلمة', tone: 'NEUTRAL' },
                                    ],
                                },
                            },
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: { descriptionAr: 'استمع، ولاحظ النون التي تُسمع ولا تُكتب.', descriptionEn: 'Listen, and notice the nun.', type: 'SOUND' },
                            },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: {
                                    columns: ['الحرف المضموم', 'يُنطق', 'يُكتب'],
                                    rows: [{ cells: [{ text: 'بُ' }, { text: 'بُ**ن**' }, { text: 'بٌ' }] }],
                                },
                            },
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: { kind: 'INFO', tag: 'معلومة', definition: 'يعتبر التنوين بالضم أسهل أنواع التنوين.' },
                            },
                            {
                                layoutType: StepLayoutType.BANNER,
                                data: { type: 'SOUND', labelAr: 'حروف أخرى اضغط لتسمعها', labelEn: 'More letters: tap to hear them' },
                            },
                            {
                                layoutType: StepLayoutType.GRID_5,
                                data: { items: [{ text: 'جٌ', audioUrl: 'asset:assets/ArabicLetters-audio/Jeem/Jeem1.mp3' }] },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { descriptionAr: 'اضغط على الكلمة لتسمعها.', descriptionEn: 'Tap the word.', type: 'INFO' } },
                            {
                                layoutType: StepLayoutType.PARTS_TO_WORD,
                                data: {
                                    words: [
                                        {
                                            parts: [{ text: 'رَ' }, { text: 'قِيـ' }, { text: 'ـبٌ', isHighlighted: true }],
                                            word: { text: 'رَقِيبٌ' },
                                        },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { descriptionAr: 'استمع إلى الآيات.', descriptionEn: 'Listen to the verses.', type: 'SOUND' } },
                            {
                                layoutType: StepLayoutType.QURAN_EXAMPLES,
                                data: { examples: [{ text: 'عَذَابٌ وَاصِبٌ', surah: 37, ayah: 9, target: 'mushaf' }] },
                            },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_9]: {
        summary: 'PATTERN_9 (RULE-CARD, BANNER, GRID-5, TRANSFORM-TABLE, PARTS-TO-WORD x3, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 9 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.RULE_CARD, data: { kind: 'INFO', term: '( أ، ب الساكنة )' } },
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'استمع للسكون.' } },
                            { layoutType: StepLayoutType.GRID_5, data: { items: [{ text: 'أَبْ' }] } },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: { columns: ['المقطع', 'النطق'], rows: [{ cells: [{ text: 'أَ + بْ' }, { text: 'أَبْ' }] }] },
                            },
                            { layoutType: StepLayoutType.RULE_CARD, data: { kind: 'INFO', tag: 'معلومة', definition: 'السكون هو عكس الحركة.' } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.PARTS_TO_WORD, data: { words: [{ parts: [{ text: 'أَبْـ' }, { text: 'ـصَارُ' }], word: { text: 'أَبْصَارُ' } }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'وَتَبَّ', surah: 111, ayah: 1, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_10]: {
        summary: 'PATTERN_10 (RULE-CARD + points, TILE-GROUPS, SYLLABLE-WORD-PAIRS, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 10 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: {
                                    tag: 'القاعدة',
                                    term: 'ٱللَّامُ ٱلشَّمْسِيَّة',
                                    points: [{ label: 'تَعْرِيفُهَا', text: 'هِيَ لَام تُكْتَب وَلَا تُنْطَق.' }],
                                },
                            },
                            {
                                layoutType: StepLayoutType.TILE_GROUPS,
                                data: {
                                    heading: 'اخْتَارَت اللام الشَّمسِيَّة ١٤ حَرْفًا',
                                    groups: [{ label: '٦ أخوات', items: [{ text: 'س ، ش' }] }],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'اقرأ المقطع ثم الكلمة.' } },
                            {
                                layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS,
                                data: { heading: 'اقرأ: المقطع ثم الكلمة', pairs: [{ syllable: { text: 'أَنَّـ' }, word: { text: 'ٱلنَّجْوَىٰ' } }] },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'وَٱلشَّمْسِ وَضُحَىٰهَا', surah: 91, ayah: 1, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_11]: {
        summary: 'PATTERN_11 (EXAMPLES only: SYLLABLE-WORD-PAIRS x2, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 11 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'تدريب ١',
                    tabNameEn: 'Practice 1',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'تدريب ١.' } },
                            { layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS, data: { pairs: [{ syllable: { text: 'أَظِّ' }, word: { text: 'ٱلظِّلِّ' } }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'تدريب ٢',
                    tabNameEn: 'Practice 2',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'تدريب ٢.' } },
                            {
                                layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS,
                                data: { syllableLabel: 'المقطع', wordLabel: 'الآية', pairs: [{ syllable: { text: 'طُرِّ' }, word: { text: 'ٱللَّهُ يَبْسُطُ ٱلرِّزْقَ' } }] },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', surah: 1, ayah: 6, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_12]: {
        summary: 'PATTERN_12 (RULE-CARD + hangingPoints, TRANSFORM-TABLE + arrows/resultColumn, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 12 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.RULE_CARD,
                                data: {
                                    tag: 'القاعدة',
                                    term: 'همزة القطع وهمزة الوصل',
                                    hangingPoints: true,
                                    points: [{ label: 'همزة القطع', text: 'تأتي في أول ووسط وآخر الكلمة.', example: 'أَمْوَٰلَهُمْ' }],
                                },
                            },
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'استمع وقارن.' } },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: {
                                    description: '★★ تدريب ★★',
                                    arrows: false,
                                    resultColumn: 1,
                                    columns: ['المقطع', 'همزة الوصل', 'همزة القطع'],
                                    rows: [{ cells: [{ text: 'فَعْـ' }, { text: 'فَٱعْبُدْ' }, { text: 'فَأَعْرِضْ' }] }],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'فَٱعْبُدْهُ', surah: 19, ayah: 65, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_13]: {
        summary: 'PATTERN_13 (RULE-CARD, TRANSFORM-TABLE, GRID-2 + heading, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 13 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.RULE_CARD, data: { tag: 'القاعدة', term: 'همزة الوصل', definition: 'تسقط في وصل الكلام.' } },
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'استمع.' } },
                            { layoutType: StepLayoutType.TRANSFORM_TABLE, data: { columns: ['نطقًا', 'كتابة'], rows: [{ cells: [{ text: 'وَصْـ' }, { text: 'وَٱصْبِرْ' }] }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'اقرأ الكلمات.' } },
                            { layoutType: StepLayoutType.GRID_2, data: { heading: 'أمثلة', items: [{ text: 'وَٱصْبِرْ' }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'وَٱصْبِرْ لِحُكْمِ رَبِّكَ', surah: 52, ayah: 48, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_14]: {
        summary: 'PATTERN_14 (RULE-CARD x2, GRID-2 x2)',
        description: 'Part 2 Pattern 14 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.RULE_CARD, data: { tag: 'القاعدة', term: 'الابتداء بهمزة الوصل', points: [{ marker: '١.', text: 'تنطق مفتوحة مع لام التعريف.' }] } },
                            { layoutType: StepLayoutType.RULE_CARD, data: { kind: 'INFO', tag: 'اللام الشمسية', definition: 'لام تكتب ولا تنطق.' } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'القمرية',
                    tabNameEn: 'Moon Lam',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة اللام القمرية.' } },
                            { layoutType: StepLayoutType.GRID_2, data: { items: [{ text: 'ٱلْحَمْدُ' }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الشمسية',
                    tabNameEn: 'Sun Lam',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة اللام الشمسية.' } },
                            { layoutType: StepLayoutType.GRID_2, data: { items: [{ text: 'ٱلنَّاسِ' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_15]: {
        summary: 'PATTERN_15 (RULE-CARD, TILE-GROUPS, nested BLOCKS tabs with GRID-2 & SYLLABLE-WORD-PAIRS, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 15 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.RULE_CARD, data: { tag: 'القاعدة', term: 'كيفية الابتداء بهمزة الوصل', definition: 'تُضم أو تُكسر حسب ثالث الفعل.' } },
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'استمع للأسماء السماعية.' } },
                            { layoutType: StepLayoutType.TILE_GROUPS, data: { kind: 'INFO', groups: [{ label: 'الأسماء السماعية', items: [{ text: 'ٱبْنَ' }] }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.GRID_2, tabNameAr: 'المضمومة', tabNameEn: 'With dammah', data: { heading: 'أمثلة', items: [{ text: 'ٱسْكُنْ' }] } },
                            {
                                layoutType: StepLayoutType.BLOCKS,
                                tabNameAr: 'المكسورة',
                                tabNameEn: 'With kasrah',
                                data: {
                                    blocks: [
                                        { layoutType: StepLayoutType.GRID_2, data: { heading: 'الأسماء السماعية', items: [{ text: 'ٱبْنَ' }] } },
                                        { layoutType: StepLayoutType.SYLLABLE_WORD_PAIRS, data: { table: true, pairs: [{ syllable: { text: 'اِ' }, word: { text: 'ٱبْنَ مَرْيَمَ' } }] } },
                                    ],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'ٱهْدِنَا ٱلصِّرَٰطَ', surah: 1, ayah: 6, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_16]: {
        summary: 'PATTERN_16 (RULE-CARD x2, TRANSFORM-TABLE + caption, QURAN-EXAMPLES)',
        description: 'Part 2 Pattern 16 example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.RULE_CARD, data: { tag: 'القاعدة', term: 'التقاء الساكنين', definition: 'العرب لا تجمع بين ساكنين.' } },
                            { layoutType: StepLayoutType.RULE_CARD, data: { kind: 'INFO', tag: 'معلومة', definition: 'يُحذف حرف المد عند التقاء الساكنين.' } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الكلمات',
                    tabNameEn: 'Words',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'لاحظ النطق.' } },
                            {
                                layoutType: StepLayoutType.TRANSFORM_TABLE,
                                data: { caption: 'أمثلة: نطقًا ← كتابة', columns: ['نطقًا', 'كتابة'], rows: [{ cells: [{ text: 'فِنَّـ' }, { text: 'فِى ٱلنَّارِ' }] }] },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.EXAMPLES,
                    tabNameAr: 'الجُمل',
                    tabNameEn: 'Sentences',
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'INFO', descriptionAr: 'أمثلة قرآنية.' } },
                            { layoutType: StepLayoutType.QURAN_EXAMPLES, data: { examples: [{ text: 'فِى ٱلنَّارِ', surah: 2, ayah: 175, target: 'mushaf' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_17]: {
        summary: 'PATTERN_17 (Part 1 - Alphabet Learning: GRID-5, LETTER-CARDS, ARCH-LETTER, PICTURE-WORD, GRID-3)',
        description: 'Part 1 Pattern 1 (Red Book) alphabet learning example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'اضغط على كل حرف واسمعه' } },
                            { layoutType: StepLayoutType.GRID_5, data: { title: 'الحروف الأبجدية', items: [{ text: 'إ' }, { text: 'ب' }] } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'حروف هذا الأسبوع' } },
                            {
                                layoutType: StepLayoutType.LETTER_CARDS,
                                data: {
                                    title: 'حروف هذا الأسبوع',
                                    items: [{ text: 'ح', labelAr: 'اليوم الرابع', labelEn: 'Day 4', isCurrent: true }],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 3,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.ARCH_LETTER, data: { text: 'ح' } },
                            { layoutType: StepLayoutType.GRID_5, data: { items: [{ text: 'حـ' }, { text: 'ـحـ' }, { text: 'ـح' }, { text: 'ح' }] } },
                            { layoutType: StepLayoutType.PICTURE_WORD, data: { text: '**ح**مار', imageUrl: 'https://media.alwadih.org/images/donkey.png' } },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.TRAINING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 4,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.GRID_3, data: { title: 'مراجعة الحروف', items: [{ text: 'أ' }, { text: 'ب' }, { text: 'ج' }] } },
                        ],
                    },
                },
            ],
        },
    },
    [DayPattern.PATTERN_18]: {
        summary: 'PATTERN_18 (Part 1 - Letter Positions: LETTER-CARDS, LETTER-TRAIN, PICTURE-WORD + position)',
        description: 'Part 1 Pattern 2 (Red Book) letter positions example payload.',
        value: {
            steps: [
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 1,
                    data: {
                        blocks: [
                            { layoutType: StepLayoutType.BANNER, data: { type: 'SOUND', descriptionAr: 'حروف اليوم' } },
                            {
                                layoutType: StepLayoutType.LETTER_CARDS,
                                data: {
                                    title: 'حروف اليوم',
                                    items: [{ text: 'أ', labelAr: 'حرف الألف', labelEn: 'The letter Alif' }],
                                },
                            },
                        ],
                    },
                },
                {
                    phaseType: PhaseType.LEARNING,
                    layoutType: StepLayoutType.BLOCKS,
                    order: 2,
                    data: {
                        blocks: [
                            {
                                layoutType: StepLayoutType.LETTER_TRAIN,
                                data: {
                                    items: [
                                        { text: 'أ', position: 'START' },
                                        { text: 'ـأ', position: 'MIDDLE' },
                                        { text: 'ـأ', position: 'END' },
                                    ],
                                },
                            },
                            { heading: 'كلمات فيها حرف الألف', layoutType: StepLayoutType.PICTURE_WORD, data: { text: '**أَ**كَلَ', position: 'START' } },
                            { layoutType: StepLayoutType.PICTURE_WORD, data: { text: 'سَ**أَ**لَ', position: 'MIDDLE' } },
                            { layoutType: StepLayoutType.PICTURE_WORD, data: { text: 'نَشَ**أَ**', position: 'END' } },
                        ],
                    },
                },
            ],
        },
    },
};
