import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { DayPattern } from '../enums/day-pattern.enum.js';

@Schema({ timestamps: true })
export class Day extends Document {
    @Prop({ required: true, trim: true })
    nameAr: string;

    @Prop({ required: true, trim: true })
    nameEn: string;

    @Prop({ required: true, trim: true })
    hintAr: string;

    @Prop({ required: true, trim: true })
    hintEn: string;

    @Prop({ required: true, trim: true })
    headerTextAr: string;

    @Prop({ required: true, trim: true })
    headerTextEn: string;

    @Prop({ required: true, trim: true })
    purposeAr: string;

    @Prop({ required: true, trim: true })
    purposeEn: string;

    @Prop({ type: Number, required: true, min: 1 })
    fromPage: number;

    @Prop({ type: Number, required: true, min: 1 })
    toPage: number;

    @Prop({
        type: String,
        enum: Object.values(DayPattern),
        required: true,
        index: true,
    })
    pattern: DayPattern;

    @Prop({ type: Number, required: true, min: 1 })
    expectedTime: number;

    // Many-to-One reference to Lesson (a single Lesson can have many Days)
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: Lesson.name,
        required: true,
        index: true,
    })
    lessonId: Types.ObjectId;

    @Prop({ type: Number, required: true, min: 1, index: true })
    order: number;
}

export const DaySchema = SchemaFactory.createForClass(Day);

// Optimize querying days belonging to a specific lesson in display order and enforce unique order per lesson
DaySchema.index({ lessonId: 1, order: 1, createdAt: 1 });
DaySchema.index(
    { lessonId: 1, order: 1 },
    { unique: true, partialFilterExpression: { order: { $type: 'number' } } },
);
