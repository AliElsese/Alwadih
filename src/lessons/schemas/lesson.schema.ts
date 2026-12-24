import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { Unit } from '../../units/schemas/unit.schema.js';

@Schema({ timestamps: true })
export class Lesson extends Document {
    @Prop({ required: true, trim: true })
    nameAr: string;

    @Prop({ required: true, trim: true })
    nameEn: string;

    @Prop({ type: Number, default: 0, min: 0 })
    days: number;

    @Prop({ type: Number, required: true, min: 1 })
    fromPage: number;

    @Prop({ type: Number, required: true, min: 1 })
    toPage: number;

    @Prop({ type: Boolean, default: true, index: true })
    isPublished: boolean;

    // Many-to-One reference to Unit (a single Unit can have many Lessons)
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: Unit.name,
        required: true,
        index: true,
    })
    unitId: Types.ObjectId;

    @Prop({ type: Number, required: true, min: 1, index: true })
    order: number;
}

export const LessonSchema = SchemaFactory.createForClass(Lesson);

// Optimize querying lessons by unit, published status, display order, and uniqueness checks
LessonSchema.index({ unitId: 1, order: 1, createdAt: 1 });
LessonSchema.index({ isPublished: 1, order: 1, createdAt: 1 });
LessonSchema.index({ order: 1, createdAt: 1 });
LessonSchema.index({ unitId: 1, nameAr: 1 });
LessonSchema.index({ unitId: 1, nameEn: 1 });
LessonSchema.index(
    { unitId: 1, order: 1 },
    { unique: true, partialFilterExpression: { order: { $type: 'number' } } },
);