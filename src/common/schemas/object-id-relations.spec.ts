import { describe, it, expect } from 'vitest';
import { Types } from 'mongoose';
import { UnitSchema } from '../../units/schemas/unit.schema.js';
import { LessonSchema } from '../../lessons/schemas/lesson.schema.js';
import { DaySchema } from '../../days/schemas/day.schema.js';
import { PhaseSchema } from '../../phases/schemas/phase.schema.js';
import { StepSchema } from '../../steps/schemas/step.schema.js';
import { UserProgressSchema } from '../../journey/schemas/user-progress.schema.js';
import { PreferenceSchema } from '../../preferences/schemas/preferences.schema.js';
import { SupportRequestSchema } from '../../support/schemas/support-request.schema.js';

describe('Mongoose ObjectId relation paths', () => {
    const sampleHexId = '674123abc456def789012346';

    const singleRefCases = [
        { name: 'Unit.partId', schema: UnitSchema, path: 'partId' },
        { name: 'Lesson.unitId', schema: LessonSchema, path: 'unitId' },
        { name: 'Day.lessonId', schema: DaySchema, path: 'lessonId' },
        { name: 'Phase.dayId', schema: PhaseSchema, path: 'dayId' },
        { name: 'Step.phaseId', schema: StepSchema, path: 'phaseId' },
        { name: 'Preference.userId', schema: PreferenceSchema, path: 'userId' },
        { name: 'SupportRequest.userId', schema: SupportRequestSchema, path: 'userId' },
        { name: 'UserProgress.userId', schema: UserProgressSchema, path: 'userId' },
        { name: 'UserProgress.currentPartId', schema: UserProgressSchema, path: 'currentPartId' },
        { name: 'UserProgress.currentUnitId', schema: UserProgressSchema, path: 'currentUnitId' },
        { name: 'UserProgress.currentLessonId', schema: UserProgressSchema, path: 'currentLessonId' },
        { name: 'UserProgress.currentDayId', schema: UserProgressSchema, path: 'currentDayId' },
        { name: 'UserProgress.currentPhaseId', schema: UserProgressSchema, path: 'currentPhaseId' },
        { name: 'UserProgress.currentStepId', schema: UserProgressSchema, path: 'currentStepId' },
    ];

    it.each(singleRefCases)('$name should be ObjectId and cast string to Types.ObjectId', ({ schema, path }) => {
        const schemaType = schema.path(path);
        expect(schemaType.instance).toBe('ObjectId');
        const casted = schemaType.cast(sampleHexId);
        expect(casted).toBeInstanceOf(Types.ObjectId);
        expect(casted.toString()).toBe(sampleHexId);
    });

    const arrayRefPaths = [
        'completedPartIds',
        'completedUnitIds',
        'completedLessonIds',
        'completedDayIds',
        'completedPhaseIds',
        'completedStepIds',
    ];

    it.each(arrayRefPaths)('UserProgress.%s should cast array of strings to Types.ObjectId[]', (path) => {
        const schemaType = UserProgressSchema.path(path) as unknown as {
            instance: string;
            embeddedSchemaType?: { instance: string };
            caster?: { instance: string };
            cast(val: string[]): Types.ObjectId[];
        };
        expect(schemaType.instance).toBe('Array');
        const elemType = schemaType.embeddedSchemaType ?? schemaType.caster;
        expect(elemType?.instance).toBe('ObjectId');
        const casted = schemaType.cast([sampleHexId]);
        expect(casted[0]).toBeInstanceOf(Types.ObjectId);
        expect(casted[0].toString()).toBe(sampleHexId);
    });
});
