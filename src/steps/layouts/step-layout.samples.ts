import { StepLayoutType } from '../enums/step.enum.js';
import { GridLayoutData, LetterFormsWordBuilderData } from './step-layout.types.js';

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

export const stepLayoutSamples: Record<StepLayoutType, GridLayoutData | LetterFormsWordBuilderData> = {
    [StepLayoutType.GRID_2]: gridSample,
    [StepLayoutType.GRID_4]: gridSample,
    [StepLayoutType.GRID_5]: gridSample,
    [StepLayoutType.LETTER_FORMS_WORD_BUILDER]: letterFormsWordBuilderSample,
};
