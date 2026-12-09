import { StepLayoutType } from '../enums/step.enum.js';

export const stepLayoutSamples: Record<StepLayoutType, Record<string, unknown>> = {
    [StepLayoutType.GRID_2]: {
        title: 'تدريب على الحروف المتشابهة',
        items: [
            { text: 'بِ', audioUrl: 'https://cdn.alwadih.com/audio/bi.mp3' },
            { text: 'تِ', audioUrl: 'https://cdn.alwadih.com/audio/ti.mp3' },
        ],
    },
    [StepLayoutType.GRID_3]: {
        title: 'شبكة من 3 أعمدة',
        items: [
            { text: 'بَ', audioUrl: 'https://cdn.alwadih.com/audio/ba.mp3' },
            { text: 'تَ', audioUrl: 'https://cdn.alwadih.com/audio/ta.mp3' },
            { text: 'ثَ', audioUrl: 'https://cdn.alwadih.com/audio/tha.mp3' },
        ],
    },
    [StepLayoutType.GRID_4]: {
        title: 'شبكة من 4 أعمدة',
        items: [
            { text: 'ء', audioUrl: 'https://cdn.alwadih.com/audio/hamza.mp3' },
            { text: 'هـ', audioUrl: 'https://cdn.alwadih.com/audio/ha.mp3' },
            { text: 'ع', audioUrl: 'https://cdn.alwadih.com/audio/ain.mp3' },
            { text: 'ح', audioUrl: 'https://cdn.alwadih.com/audio/haa.mp3' },
        ],
    },
    [StepLayoutType.GRID_5]: {
        title: 'شبكة من 5 أعمدة',
        items: [
            { text: 'إِ', audioUrl: 'https://cdn.alwadih.com/audio/i.mp3' },
            { text: 'بِ', audioUrl: 'https://cdn.alwadih.com/audio/bi.mp3' },
            { text: 'تِ', audioUrl: 'https://cdn.alwadih.com/audio/ti.mp3' },
            { text: 'ثِ', audioUrl: 'https://cdn.alwadih.com/audio/thi.mp3' },
            { text: 'جِ', audioUrl: 'https://cdn.alwadih.com/audio/ji.mp3' },
        ],
    },
    [StepLayoutType.LETTER_FORMS_WORD_BUILDER]: {
        title: 'أشكال الحروف وتهجي الكلمات',
        letterForms: [
            { text: 'بِـ', isTarget: true },
            { text: 'ـبِـ', isTarget: true },
            { text: 'ـبِ', isTarget: true },
        ],
        examples: [
            {
                firstLetter: { text: 'تَ', audioUrl: 'https://cdn.alwadih.com/audio/ta.mp3' },
                targetLetter: { text: 'ـبِـ' },
                blendedPart: { text: 'تَبِـ', audioUrl: 'https://cdn.alwadih.com/audio/tabi.mp3' },
                remainingLetter: { text: 'عَ' },
                fullWord: { text: 'تَبِعَ', audioUrl: 'https://cdn.alwadih.com/audio/tabia.mp3' },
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
