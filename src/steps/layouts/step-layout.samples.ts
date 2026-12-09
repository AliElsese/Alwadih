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

export const stepLayoutSamples: Record<StepLayoutType, Record<string, unknown>> = {
    [StepLayoutType.GRID_2]: GRID_SAMPLE_DATA,
    [StepLayoutType.GRID_3]: GRID_SAMPLE_DATA,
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
    [StepLayoutType.RULE_CARD]: {
        title: 'القاعدة',
        description: 'شرح القاعدة التعليمية',
    },
    [StepLayoutType.NUMBERED_NOTES]: {
        title: 'ملاحظات مهمة',
        items: ['الملاحظة الأولى', 'الملاحظة الثانية'],
    },
    [StepLayoutType.TRANSFORM_TABLE]: {
        title: 'جدول التحويل',
        rows: [],
    },
    [StepLayoutType.PARTS_TO_WORD]: {
        title: 'تركيب الكلمة',
        items: [],
    },
};
