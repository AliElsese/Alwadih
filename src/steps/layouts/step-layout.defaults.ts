import { StepLayoutType } from '../enums/step.enum.js';
import { BannerVariant } from './step-layout.types.js';

function createEmptyGridData(): Record<string, unknown> {
    return {
        title: '',
        subtitle: '',
        heading: '',
        description: '',
        items: [{ text: '', audioUrl: '' }],
    };
}

/**
 * Returns a fresh empty default `data` skeleton for any `StepLayoutType`
 * so the admin frontend can immediately render empty input fields for unsaved phases.
 */
export function getEmptyLayoutData(layoutType: StepLayoutType): Record<string, unknown> {
    switch (layoutType) {
        case StepLayoutType.GRID_2:
        case StepLayoutType.GRID_3:
        case StepLayoutType.GRID_4:
        case StepLayoutType.GRID_5:
            return createEmptyGridData();

        case StepLayoutType.BANNER:
            return {
                type: '',
                variant: BannerVariant.DESCRIPTION_ONLY,
                descriptionAr: '',
                descriptionEn: '',
                messageAr: '',
                messageEn: '',
                labelAr: '',
                labelEn: '',
                audioUrl: '',
            };

        case StepLayoutType.LETTER_FORMS_WORD_BUILDER:
            return {
                title: '',
                subtitle: '',
                sections: [
                    {
                        title: '',
                        letterForms: [{ text: '', audioUrl: '', isTarget: false }],
                        examples: [
                            {
                                firstLetter: { text: '', audioUrl: '' },
                                targetLetter: { text: '', audioUrl: '' },
                                blendedPart: { text: '', audioUrl: '' },
                                remainingLetter: { text: '', audioUrl: '' },
                                fullWord: { text: '', audioUrl: '' },
                            },
                        ],
                    },
                ],
            };

        case StepLayoutType.RULE_CARD:
            return {
                kind: '',
                tag: '',
                term: '',
                definition: '',
                hangingPoints: false,
                letters: [{ text: '', audioUrl: '' }],
                facts: [{ text: '', tone: 'NEUTRAL' }],
                points: [{ label: '', marker: '', text: '', example: '' }],
            };

        case StepLayoutType.NUMBERED_NOTES:
            return {
                heading: '',
                numbered: true,
                items: [''],
            };

        case StepLayoutType.TRANSFORM_TABLE:
            return {
                title: '',
                heading: '',
                description: '',
                caption: '',
                arrows: true,
                columns: [''],
                rows: [{ cells: [{ text: '', audioUrl: '' }] }],
            };

        case StepLayoutType.PARTS_TO_WORD:
            return {
                words: [
                    {
                        parts: [{ text: '', audioUrl: '', isHighlighted: false }],
                        word: { text: '', audioUrl: '' },
                    },
                ],
            };

        case StepLayoutType.QURAN_EXAMPLES:
            return {
                title: '',
                heading: '',
                examples: [{ text: '', surah: 1, ayah: 1, target: 'mushaf', audioUrl: '' }],
            };

        case StepLayoutType.NOTEBOOK_PAIRS:
            return {
                heading: '',
                revealLabel: '',
                pages: [
                    {
                        pairs: [
                            {
                                items: [{ text: '', audioUrl: '' }],
                                hidden: false,
                            },
                        ],
                    },
                ],
            };

        case StepLayoutType.NOTE_COLUMNS:
            return {
                tag: '',
                heading: '',
                columns: [{ heading: '', numbered: true, items: [''] }],
            };

        case StepLayoutType.TILE_GROUPS:
            return {
                kind: '',
                heading: '',
                groups: [{ label: '', items: [{ text: '', audioUrl: '' }] }],
            };

        case StepLayoutType.SYLLABLE_WORD_PAIRS:
            return {
                heading: '',
                syllableLabel: '',
                wordLabel: '',
                table: false,
                pairs: [
                    {
                        syllable: { text: '', audioUrl: '' },
                        word: { text: '', audioUrl: '' },
                    },
                ],
            };

        case StepLayoutType.LETTER_CARDS:
            return {
                title: '',
                items: [{ text: '', audioUrl: '', labelAr: '', labelEn: '', isCurrent: false }],
            };

        case StepLayoutType.ARCH_LETTER:
            return {
                text: '',
                audioUrl: '',
            };

        case StepLayoutType.PICTURE_WORD:
            return {
                text: '',
                audioUrl: '',
                imageUrl: '',
                position: '',
            };

        case StepLayoutType.LETTER_TRAIN:
            return {
                items: [
                    { text: '', audioUrl: '', position: 'START' },
                    { text: '', audioUrl: '', position: 'MIDDLE' },
                    { text: '', audioUrl: '', position: 'END' },
                ],
            };

        case StepLayoutType.BLOCKS:
            return {
                blocks: [],
            };

        default:
            return {};
    }
}
