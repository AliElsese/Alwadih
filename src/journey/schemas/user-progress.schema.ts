import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { Day } from '../../days/schemas/day.schema.js';
import { Step } from '../../steps/schemas/step.schema.js';

@Schema({ _id: false })
export class DayCompletionRecord {
    @Prop({ type: SchemaTypes.ObjectId, ref: Day.name, required: true })
    dayId: Types.ObjectId;

    @Prop({ type: Date, required: true })
    completedAt: Date;

    @Prop({ type: String, required: true })
    localDate: string;

    @Prop({ type: String, required: true })
    timezone: string;

    @Prop({ type: Number, required: true, default: 10 })
    pointsAwarded: number;
}

export const DayCompletionRecordSchema = SchemaFactory.createForClass(DayCompletionRecord);

@Schema({ timestamps: true })
export class UserProgress extends Document {
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: User.name,
        required: true,
        unique: true,
        index: true,
    })
    userId: Types.ObjectId;

    // Current pointer in the educational journey
    @Prop({ type: SchemaTypes.ObjectId, ref: Part.name, default: null })
    currentPartId?: Types.ObjectId;

    @Prop({ type: SchemaTypes.ObjectId, ref: Unit.name, default: null })
    currentUnitId?: Types.ObjectId;

    @Prop({ type: SchemaTypes.ObjectId, ref: Lesson.name, default: null })
    currentLessonId?: Types.ObjectId;

    @Prop({ type: SchemaTypes.ObjectId, ref: Day.name, default: null })
    currentDayId?: Types.ObjectId;

    @Prop({ type: SchemaTypes.ObjectId, ref: Step.name, default: null })
    currentStepId?: Types.ObjectId;

    // Sets of completed IDs
    @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: Part.name }], default: [] })
    completedPartIds: Types.ObjectId[];

    @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: Unit.name }], default: [] })
    completedUnitIds: Types.ObjectId[];

    @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: Lesson.name }], default: [] })
    completedLessonIds: Types.ObjectId[];

    @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: Day.name }], default: [] })
    completedDayIds: Types.ObjectId[];

    @Prop({ type: [{ type: SchemaTypes.ObjectId, ref: Step.name }], default: [] })
    completedStepIds: Types.ObjectId[];

    // Authoritative learner progress metrics
    @Prop({ type: Number, default: 0 })
    totalPoints: number;

    @Prop({ type: Number, default: 0 })
    currentStreak: number;

    @Prop({ type: Number, default: 0 })
    longestStreak: number;

    @Prop({ type: String, default: null })
    lastActiveLocalDate?: string | null;

    @Prop({ type: String, default: null })
    lastCompletedLocalDate?: string | null;

    @Prop({ type: [DayCompletionRecordSchema], default: [] })
    dayCompletions: DayCompletionRecord[];
}

export const UserProgressSchema = SchemaFactory.createForClass(UserProgress);
