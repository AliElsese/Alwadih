import { describe, it, expect } from 'vitest';
import { validateStepLayoutData } from './step-layout.validator.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { stepLayoutSamples } from './step-layout.samples.js';

describe('validateStepLayoutData (14 StepLayoutType values)', () => {
    it.each(Object.values(StepLayoutType))(
        'accepts sample payload for %s',
        (layoutType) => {
            const result = validateStepLayoutData(layoutType, stepLayoutSamples[layoutType]);
            expect(result.valid).toBe(true);
        },
    );

    it('accepts PATTERN_3 variants: NUMBERED-NOTES (numbered: false), TRANSFORM-TABLE (parts & isTarget), PARTS-TO-WORD (isHighlighted)', () => {
        expect(
            validateStepLayoutData(StepLayoutType.NUMBERED_NOTES, {
                heading: 'كراسي الألف',
                numbered: false,
                items: ['لا نقرأ الكرسي،', 'نقرأ المد الذي عليه'],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.TRANSFORM_TABLE, {
                columns: ['الكرسي', 'المد', 'نطقًا', 'كتابة'],
                rows: [
                    {
                        cells: [
                            { text: 'ـىٰـ' },
                            { text: 'ا', isTarget: true },
                            { parts: [{ text: 'بَـ', audioUrl: 'asset:a.mp3' }, { text: 'ـنَا' }] },
                            { text: 'بَنَىٰهَا', audioUrl: 'asset:a.mp3' },
                        ],
                    },
                ],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.PARTS_TO_WORD, {
                words: [
                    {
                        parts: [
                            { text: 'طَـ', audioUrl: 'asset:a.mp3' },
                            { text: 'هَا', audioUrl: 'asset:b.mp3', isHighlighted: true },
                        ],
                        word: { text: 'طَحَىٰهَا', audioUrl: 'asset:a.mp3' },
                    },
                ],
            }).valid,
        ).toBe(true);
    });

    it('accepts PATTERN_4 variants: BANNER (type only), TRANSFORM-TABLE (title), NOTEBOOK-PAIRS (heading)', () => {
        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'SOUND',
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.TRANSFORM_TABLE, {
                title: 'لاحظ أن: الواو هنا هي كرسي للهمزة',
                columns: ['نطقًا', 'كتابة'],
                rows: [
                    {
                        cells: [
                            { parts: [{ text: 'هَا', audioUrl: 'asset:a.mp3' }] },
                            { text: 'هَٰٓؤُلَآءِ', audioUrl: 'asset:a.mp3' },
                        ],
                    },
                ],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.NOTEBOOK_PAIRS, {
                heading: 'تمرين: اقرأ الصوت القصير ثم الطويل',
                pages: [
                    {
                        pairs: [
                            { items: [{ text: 'إِ', audioUrl: 'asset:a.mp3' }, { text: 'ئِى', audioUrl: 'asset:a.mp3' }] },
                        ],
                    },
                ],
            }).valid,
        ).toBe(true);
    });

    it('accepts PATTERN_6 variant: QURAN-EXAMPLES with optional title and optional audioUrl', () => {
        expect(
            validateStepLayoutData(StepLayoutType.QURAN_EXAMPLES, {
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
                    },
                ],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.QURAN_EXAMPLES, {
                examples: [
                    { text: 'نص', surah: 36, ayah: 73, target: 'mushaf', audioUrl: '   ' },
                ],
            }).valid,
        ).toBe(false);
    });

    it('accepts PATTERN_7 GRID-4 (description) and rejects deprecated QURAN-EXAMPLES subtitle', () => {
        expect(
            validateStepLayoutData(StepLayoutType.GRID_4, {
                subtitle: 'الواو الصغيرة المدية',
                description: 'التي ترسم بين حرفين الأول مضموم.',
                items: [{ text: '**هُۥ**', audioUrl: 'asset:a.mp3' }],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.QURAN_EXAMPLES, {
                subtitle: 'أمثلة قرآنية:',
                examples: [
                    { text: 'فَيُضَٰعِفَ**هُۥ** لَهُۥ', surah: 57, ayah: 11, target: 'mushaf' },
                ],
            }).valid,
        ).toBe(false);
    });

    it.each([StepLayoutType.GRID_2, StepLayoutType.GRID_3, StepLayoutType.GRID_4, StepLayoutType.GRID_5])(
        'rejects empty items for %s',
        (layoutType) => {
            const result = validateStepLayoutData(layoutType, { items: [] });
            expect(result.valid).toBe(false);
        },
    );

    it('rejects LETTER-FORMS-WORD-BUILDER missing sections and letterForms/examples', () => {
        const result = validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, { title: 'Only title' });
        expect(result.valid).toBe(false);
    });

    it('rejects nested BLOCKS inside BLOCKS', () => {
        const result = validateStepLayoutData(StepLayoutType.BLOCKS, {
            blocks: [
                {
                    layoutType: StepLayoutType.BLOCKS,
                    data: { blocks: [] },
                },
            ],
        });
        expect(result.valid).toBe(false);
    });

    it('rejects BLOCKS with invalid inner block data', () => {
        const result = validateStepLayoutData(StepLayoutType.BLOCKS, {
            blocks: [
                {
                    layoutType: StepLayoutType.QURAN_EXAMPLES,
                    data: { examples: [{ text: 'نص', surah: 0, ayah: 1, target: 'mushaf' }] },
                },
            ],
        });
        expect(result.valid).toBe(false);
    });

    it('validates all 5 BANNER variants and preserves legacy BANNER compatibility', () => {
        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'INFO',
                variant: 'DESCRIPTION_ONLY',
                descriptionAr: 'اقرأ الأمثلة',
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'INFO',
                variant: 'DESCRIPTION_MESSAGE',
                descriptionAr: 'اقرأ الأمثلة',
                messageAr: 'اضغط للاستماع',
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'INFO',
                variant: 'MESSAGE_ONLY',
                messageAr: 'تنبيه مهم',
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'SOUND',
                variant: 'SOUND_ONLY',
                audioUrl: 'https://media.alwadih.org/audio/general/test.mp3',
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'SOUND',
                variant: 'SOUND_WITH_DESCRIPTION',
                descriptionAr: 'استمع للنطق',
                audioUrl: 'https://media.alwadih.org/audio/general/test.mp3',
            }).valid,
        ).toBe(true);

        // Missing required fields for variants must fail
        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'SOUND',
                variant: 'SOUND_ONLY',
            }).valid,
        ).toBe(false);

        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'INFO',
                variant: 'UNKNOWN_VARIANT',
                descriptionAr: 'نص',
            }).valid,
        ).toBe(false);

        // Legacy BANNER without variant remains valid
        expect(validateStepLayoutData(StepLayoutType.BANNER, { type: 'SOUND' }).valid).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.BANNER, { type: 'letters_grid', descriptionAr: 'قاعدة الكسر' }).valid,
        ).toBe(true);
    });

    it('accepts optional audioUrl in GRID and LETTER-FORMS-WORD-BUILDER and optional target/headings per Contract v1', () => {
        expect(
            validateStepLayoutData(StepLayoutType.GRID_4, {
                items: [{ text: 'بِ' }, { text: 'تِ', audioUrl: 'https://media.alwadih.org/audio/letters/t.mp3' }],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.LETTER_FORMS_WORD_BUILDER, {
                sections: [
                    {
                        letterForms: [{ text: 'بِـ' }],
                        examples: [
                            {
                                firstLetter: { text: 'تَـ' },
                                targetLetter: { text: 'ـبِـ' },
                                blendedPart: { text: 'تَبِـ' },
                                remainingLetter: { text: 'عَ' },
                                fullWord: { text: 'تَبِعَ' },
                            },
                        ],
                    },
                ],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.QURAN_EXAMPLES, {
                examples: [{ text: 'كَمَثَلِ ءَادَمَ', surah: 3, ayah: 59 }],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.RULE_CARD, {
                letters: [{ text: 'ا' }],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.NUMBERED_NOTES, {
                items: ['ملاحظة أولى'],
            }).valid,
        ).toBe(true);

        expect(
            validateStepLayoutData(StepLayoutType.NOTE_COLUMNS, {
                columns: [{ items: ['عنصر'] }],
            }).valid,
        ).toBe(true);
    });

    it('validates Part 2 layouts (TILE-GROUPS, SYLLABLE-WORD-PAIRS) and new optional fields on existing layouts', () => {
        // TILE-GROUPS
        expect(
            validateStepLayoutData(StepLayoutType.TILE_GROUPS, {
                heading: 'حروف اللام الشمسية',
                kind: 'INFO',
                groups: [{ label: '٦ أخوات', items: [{ text: 'س ، ش' }] }],
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.TILE_GROUPS, { groups: [] }).valid,
        ).toBe(false);

        // SYLLABLE-WORD-PAIRS
        expect(
            validateStepLayoutData(StepLayoutType.SYLLABLE_WORD_PAIRS, {
                heading: 'اقرأ المقطع ثم الكلمة',
                syllableLabel: 'المقطع',
                wordLabel: 'الآية',
                table: true,
                pairs: [
                    {
                        syllable: { text: 'أَنَّـ', audioUrl: 'https://media.alwadih.org/audio/words/1.mp3' },
                        word: { text: 'ٱلنَّجْوَىٰ', audioUrl: 'https://media.alwadih.org/audio/words/2.mp3' },
                    },
                ],
            }).valid,
        ).toBe(true);

        // RULE-CARD with facts, kind, points, hangingPoints (no letters)
        expect(
            validateStepLayoutData(StepLayoutType.RULE_CARD, {
                tag: 'القاعدة',
                term: 'التنوين',
                definition: 'نون زائدة',
                facts: [
                    { text: 'تُنطق', tone: 'POSITIVE' },
                    { text: 'لا تُكتب', tone: 'NEGATIVE' },
                    { text: 'في آخر الكلمة', tone: 'NEUTRAL' },
                ],
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.RULE_CARD, {
                kind: 'INFO',
                tag: 'معلومة',
                definition: 'معلومة إضافية',
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.RULE_CARD, {
                tag: 'القاعدة',
                term: 'همزة الوصل',
                hangingPoints: true,
                points: [{ label: 'الضبط', marker: '١.', text: 'نص', example: 'أَمْوَٰلَهُمْ' }],
            }).valid,
        ).toBe(true);

        // BANNER with labelAr / labelEn
        expect(
            validateStepLayoutData(StepLayoutType.BANNER, {
                type: 'SOUND',
                labelAr: 'حروف أخرى',
                labelEn: 'More letters',
            }).valid,
        ).toBe(true);

        // TRANSFORM-TABLE with heading, description, caption, arrows, resultColumn
        expect(
            validateStepLayoutData(StepLayoutType.TRANSFORM_TABLE, {
                description: 'تدريب',
                caption: 'أمثلة',
                arrows: false,
                resultColumn: 1,
                columns: ['أ', 'ب'],
                rows: [{ cells: [{ text: 'فَعْـ' }, { text: 'فَٱعْبُدْ' }] }],
            }).valid,
        ).toBe(true);

        // Nested BLOCKS (depth 1 allowed, depth 2 rejected)
        expect(
            validateStepLayoutData(StepLayoutType.BLOCKS, {
                blocks: [
                    {
                        layoutType: StepLayoutType.BLOCKS,
                        tabNameAr: 'المكسورة',
                        tabNameEn: 'With kasrah',
                        data: {
                            blocks: [{ layoutType: StepLayoutType.GRID_2, data: { heading: 'أمثلة', items: [{ text: 'ٱبْنَ' }] } }],
                        },
                    },
                ],
            }).valid,
        ).toBe(true);
    });

    it('validates Part 1 layouts (LETTER-CARDS, ARCH-LETTER, PICTURE-WORD, LETTER-TRAIN)', () => {
        // LETTER-CARDS
        expect(
            validateStepLayoutData(StepLayoutType.LETTER_CARDS, {
                title: 'حروف هذا الأسبوع',
                items: [
                    { text: 'ه', audioUrl: 'https://media.alwadih.org/audio/ha.mp3', labelAr: 'اليوم الأول', labelEn: 'Day 1' },
                    { text: 'ح', labelAr: 'اليوم الرابع', labelEn: 'Day 4', isCurrent: true },
                ],
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.LETTER_CARDS, { items: [] }).valid,
        ).toBe(false);

        // ARCH-LETTER
        expect(
            validateStepLayoutData(StepLayoutType.ARCH_LETTER, {
                text: 'ح',
                audioUrl: 'https://media.alwadih.org/audio/haa.mp3',
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.ARCH_LETTER, { text: '' }).valid,
        ).toBe(false);

        // PICTURE-WORD
        expect(
            validateStepLayoutData(StepLayoutType.PICTURE_WORD, {
                text: '**ح**مار',
                audioUrl: 'https://media.alwadih.org/audio/haa.mp3',
                imageUrl: 'https://media.alwadih.org/images/donkey.png',
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.PICTURE_WORD, {
                text: '**أَ**كَلَ',
                position: 'START',
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.PICTURE_WORD, {
                text: '**أَ**كَلَ',
                position: 'INVALID_POS',
            }).valid,
        ).toBe(false);

        // LETTER-TRAIN
        expect(
            validateStepLayoutData(StepLayoutType.LETTER_TRAIN, {
                items: [
                    { text: 'بـ', position: 'START' },
                    { text: 'ـبـ', position: 'MIDDLE' },
                    { text: 'ـب', position: 'END' },
                ],
            }).valid,
        ).toBe(true);
        expect(
            validateStepLayoutData(StepLayoutType.LETTER_TRAIN, {
                items: [{ text: 'بـ', position: 'WRONG' }],
            }).valid,
        ).toBe(false);
    });
});
