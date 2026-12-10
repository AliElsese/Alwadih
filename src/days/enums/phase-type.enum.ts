export enum PhaseType {
    LEARNING = 'LEARNING',
    EXAMPLES = 'EXAMPLES',
    TRAINING = 'TRAINING',
}

export interface PhaseTypeMetadata {
    type: PhaseType;
    descriptionAr: string;
    descriptionEn: string;
}

export const PHASE_TYPE_METADATA: Record<PhaseType, PhaseTypeMetadata> = {
    [PhaseType.LEARNING]: {
        type: PhaseType.LEARNING,
        descriptionAr: 'تعرف على القاعدة الجديدة',
        descriptionEn: 'Learn the new rule',
    },
    [PhaseType.EXAMPLES]: {
        type: PhaseType.EXAMPLES,
        descriptionAr: 'استمع للنطق الصحيح وكرّره',
        descriptionEn: 'Listen to correct pronunciation and repeat',
    },
    [PhaseType.TRAINING]: {
        type: PhaseType.TRAINING,
        descriptionAr: 'تفاعل مع الحروف والحركات',
        descriptionEn: 'Interact with letters and vowels',
    },
};

export function formatDayPhases(phases: PhaseType[] = []): PhaseTypeMetadata[] {
    return phases.map((phase) => PHASE_TYPE_METADATA[phase]).filter(Boolean);
}
