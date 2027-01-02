import { StepLayoutType } from '../enums/step.enum.js';

const GRID_SAMPLE_DATA: Record<string, unknown> = {
    title: 'تدريب على الحروف المرققة مع الحروف المفخمة',
    items: [
        { text: 'إِخَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِصَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِضَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِغَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِطَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِقَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِظَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'إِرَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'بِخَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِصَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِضَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِغَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِطَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِقَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِظَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'بِرَ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
    ],
};

const GRID_3_SAMPLE_DATA: Record<string, unknown> = {
    items: [
        { text: 'أَ ءَا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'بَـ بَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
        { text: 'تَـ تَا', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
        { text: 'ثَـ ثَا', audioUrl: 'asset:assets/ArabicLetters-audio/Thaa/Thaa1.mp3' },
        { text: 'جَـ جَا', audioUrl: 'asset:assets/ArabicLetters-audio/Jeem/Jeem1.mp3' },
        { text: 'حَـ حَا', audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3' },
    ],
};

const RULE_CARD_SAMPLE_DATA: Record<string, unknown> = {
    tag: 'القاعدة',
    term: 'المد',
    definition: 'هو إطالة الصوت بأحد أحرف المد',
    letters: [
        { text: 'ا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        { text: 'ى', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
        { text: 'و', audioUrl: 'asset:assets/ArabicLetters-audio/Waa/Waa1.mp3' },
    ],
};

const NUMBERED_NOTES_SAMPLE_DATA: Record<string, unknown> = {
    heading: 'شروط المد بالألف',
    items: [
        '**خالي** من **الحركات**',
        '**يسبقه** حرف مفتوح',
        '**لا يأتي** ألف المد في **أول** الكلام لأنه حرف ساكن والعرب لا تبدأ بالساكن',
    ],
};

const BANNER_SAMPLE_DATA: Record<string, unknown> = {
    descriptionAr: 'استمع، ولاحظ كيف يطول الصوت مع ألف المد.',
    descriptionEn: 'Listen, and notice how the sound gets longer with the madd alif.',
    type: 'SOUND',
};

const TRANSFORM_TABLE_SAMPLE_DATA: Record<string, unknown> = {
    columns: ['صوت قصير', 'ألف المد', 'صوت طويل'],
    rows: [
        {
            cells: [
                { text: 'ءَ أَ ئَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                { text: 'ا' },
                { text: 'ءَا', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
            ],
        },
        {
            cells: [
                { text: 'بَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
                { text: 'ا' },
                { text: 'بَا', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3' },
            ],
        },
        {
            cells: [
                { text: 'تَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                { text: 'ا' },
                { text: 'تَا', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
            ],
        },
    ],
};

const PARTS_TO_WORD_SAMPLE_DATA: Record<string, unknown> = {
    words: [
        {
            parts: [
                { text: 'ءَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                { text: 'ا' },
                { text: 'خَرَ', audioUrl: 'asset:assets/ArabicLetters-audio/Khaa/Khaa1.mp3' },
            ],
            word: { text: 'ءَاخَرَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        },
        {
            parts: [
                { text: 'ءَ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
                { text: 'ا' },
                { text: 'يَاتُ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
            ],
            word: { text: 'ءَايَاتُ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3' },
        },
    ],
};

const QURAN_EXAMPLES_SAMPLE_DATA: Record<string, unknown> = {
    title: 'أمثلة قرآنية',
    examples: [
        {
            text: 'تَابَ وَءَامَنَ وَعَمِلَ',
            surah: 25,
            ayah: 70,
            target: 'mushaf',
            audioUrl: 'https://cdn.alwadih.org/audio/quran/furqan-70.mp3',
        },
        {
            text: 'وَثُلَٰثَ وَرُبَٰعَ',
            surah: 4,
            ayah: 3,
            target: 'mushaf',
            audioUrl: 'https://cdn.alwadih.org/audio/quran/nisa-3.mp3',
        },
        {
            text: 'كَمَثَلِ ءَادَمَ',
            surah: 3,
            ayah: 59,
            target: 'mushaf',
            audioUrl: 'https://cdn.alwadih.org/audio/quran/al-imran-59.mp3',
        },
    ],
};

const NOTEBOOK_PAIRS_SAMPLE_DATA: Record<string, unknown> = {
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
                {
                    items: [
                        { text: 'تَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                        { text: 'تَا', audioUrl: 'asset:assets/ArabicLetters-audio/Taa/Taa1.mp3' },
                    ],
                },
            ],
        },
        {
            pairs: [
                {
                    items: [
                        { text: 'دَ', audioUrl: 'asset:assets/ArabicLetters-audio/Daal/Daal1.mp3' },
                        { text: 'دَا', audioUrl: 'asset:assets/ArabicLetters-audio/Daal/Daal1.mp3' },
                    ],
                },
                {
                    items: [
                        { text: 'زَ', audioUrl: 'asset:assets/ArabicLetters-audio/Zaa/Zaa1.mp3' },
                        { text: 'زَا', audioUrl: 'asset:assets/ArabicLetters-audio/Zaa/Zaa1.mp3' },
                    ],
                    hidden: true,
                },
            ],
        },
    ],
};

const NOTE_COLUMNS_SAMPLE_DATA: Record<string, unknown> = {
    tag: 'الواو',
    heading: 'وظائف حرف الواو',
    columns: [
        {
            heading: 'حرف مشكل',
            items: [
                'عليها فتحة مثل: (**عِوَجَ ، مَوَٰزِينُهُۥ**).',
                'تحتها كسرة مثل: (**قَوِىٌّ**).',
                'فوقها ضمة مثل: (**وُعِدَ**).',
                'فوقها سكون مثل: (**فَوْقِهَا**).',
            ],
        },
        {
            heading: 'مد',
            numbered: false,
            items: [
                'ساكن خالي من الحركات يسبقه حرف مضموم',
                'مثل:',
                '(**فَٰكِهُونَ**).',
            ],
        },
        {
            heading: 'كرسي',
            items: [
                'تكون فوقها ألف صغيرة أو همزة مثل: (**صَلَوٰتَكَ ، فُؤَادُ**).',
                'لا تأتي في أول الكلمة.',
                'تأتي في وسط وآخر الكلمة.',
            ],
        },
    ],
};

export const stepLayoutSamples: Record<StepLayoutType, Record<string, unknown>> = {
    [StepLayoutType.GRID_2]: GRID_SAMPLE_DATA,
    [StepLayoutType.GRID_3]: GRID_3_SAMPLE_DATA,
    [StepLayoutType.GRID_4]: GRID_SAMPLE_DATA,
    [StepLayoutType.GRID_5]: GRID_SAMPLE_DATA,
    [StepLayoutType.LETTER_FORMS_WORD_BUILDER]: {
        title: 'تدريب على تهجي الكلمات',
        sections: [
            {
                title: 'أشكال الحروف',
                letterForms: [
                    { text: 'إِ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3', isTarget: false },
                    { text: 'ـئِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3', isTarget: true },
                    { text: 'ـئـ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3', isTarget: false },
                    { text: 'ـئِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3', isTarget: false },
                    { text: 'ـئ', audioUrl: 'asset:assets/ArabicLetters-audio/Alef/Alef1.mp3', isTarget: false },
                ],
                examples: [
                    {
                        firstLetter: { text: 'يَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                        targetLetter: { text: 'ـشَـ' },
                        blendedPart: { text: 'يَشَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                        remainingLetter: { text: 'إِ' },
                        fullWord: { text: 'يَشَإِ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                    },
                    {
                        firstLetter: { text: 'يَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                        targetLetter: { text: 'ـئِـ' },
                        blendedPart: { text: 'يَئِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                        remainingLetter: { text: 'سَ' },
                        fullWord: { text: 'يَئِسَ', audioUrl: 'asset:assets/ArabicLetters-audio/Yaa/yaa1.mp3' },
                    },
                    {
                        firstLetter: { text: 'نَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Noon/Noon1.mp3' },
                        targetLetter: { text: 'ـبَـ' },
                        blendedPart: { text: 'نَبَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Noon/Noon1.mp3' },
                        remainingLetter: { text: 'إِ' },
                        fullWord: { text: 'نَبَإِ', audioUrl: 'asset:assets/ArabicLetters-audio/Noon/Noon1.mp3' },
                    },
                ],
            },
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
                    {
                        firstLetter: { text: 'حَـ', audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3' },
                        targetLetter: { text: 'ـبِـ' },
                        blendedPart: { text: 'حَبِـ', audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3' },
                        remainingLetter: { text: 'طَ' },
                        fullWord: { text: 'حَبِطَ', audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3' },
                    },
                ],
            },
        ],
    },
    [StepLayoutType.RULE_CARD]: RULE_CARD_SAMPLE_DATA,
    [StepLayoutType.NUMBERED_NOTES]: NUMBERED_NOTES_SAMPLE_DATA,
    [StepLayoutType.BANNER]: BANNER_SAMPLE_DATA,
    [StepLayoutType.TRANSFORM_TABLE]: TRANSFORM_TABLE_SAMPLE_DATA,
    [StepLayoutType.PARTS_TO_WORD]: PARTS_TO_WORD_SAMPLE_DATA,
    [StepLayoutType.QURAN_EXAMPLES]: QURAN_EXAMPLES_SAMPLE_DATA,
    [StepLayoutType.NOTEBOOK_PAIRS]: NOTEBOOK_PAIRS_SAMPLE_DATA,
    [StepLayoutType.NOTE_COLUMNS]: NOTE_COLUMNS_SAMPLE_DATA,
    [StepLayoutType.TILE_GROUPS]: {
        heading: 'اخْتَارَت اللام الشَّمسِيَّة ١٤ حَرْفًا',
        groups: [
            {
                label: '٦ أخوات',
                items: [{ text: 'س ، ش' }, { text: 'ر ، ز' }, { text: 'د ، ذ' }],
            },
            {
                label: '٢ أصحاب',
                items: [{ text: 'ل ، ن' }],
            },
        ],
    },
    [StepLayoutType.SYLLABLE_WORD_PAIRS]: {
        heading: 'اقرأ: المقطع ثم الكلمة',
        syllableLabel: 'المقطع',
        wordLabel: 'الكلمة',
        pairs: [
            {
                syllable: { text: 'أَنَّـ', audioUrl: 'asset:assets/ArabicLetters-audio/Noon/Noon1.mp3' },
                word: { text: 'ٱلنَّجْوَىٰ', audioUrl: 'asset:assets/ArabicLetters-audio/Noon/Noon1.mp3' },
            },
        ],
    },
    [StepLayoutType.LETTER_CARDS]: {
        title: 'حروف هذا الأسبوع',
        items: [
            {
                text: 'ه',
                audioUrl: 'asset:assets/ArabicLetters-audio/Ha/Ha1.mp3',
                labelAr: 'اليوم الأول',
                labelEn: 'Day 1',
            },
            {
                text: 'ح',
                audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3',
                labelAr: 'اليوم الرابع',
                labelEn: 'Day 4',
                isCurrent: true,
            },
        ],
    },
    [StepLayoutType.ARCH_LETTER]: {
        text: 'ح',
        audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3',
    },
    [StepLayoutType.PICTURE_WORD]: {
        text: '**ح**مار',
        audioUrl: 'asset:assets/ArabicLetters-audio/Haa/Haa1.mp3',
        imageUrl: 'asset:assets/images/donkey.png',
    },
    [StepLayoutType.LETTER_TRAIN]: {
        items: [
            { text: 'بـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3', position: 'START' },
            { text: 'ـبـ', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3', position: 'MIDDLE' },
            { text: 'ـب', audioUrl: 'asset:assets/ArabicLetters-audio/Ba/Ba1.mp3', position: 'END' },
        ],
    },
    [StepLayoutType.BLOCKS]: {
        blocks: [
            { layoutType: StepLayoutType.BANNER, data: BANNER_SAMPLE_DATA },
            { layoutType: StepLayoutType.RULE_CARD, data: RULE_CARD_SAMPLE_DATA },
            { layoutType: StepLayoutType.NUMBERED_NOTES, data: NUMBERED_NOTES_SAMPLE_DATA },
        ],
    },
};
