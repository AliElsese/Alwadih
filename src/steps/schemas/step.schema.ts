import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { Day } from '../../days/schemas/day.schema.js';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { StepLayoutType } from '../enums/step.enum.js';

@Schema({ timestamps: true })
export class Step extends Document {
    @Prop({ required: true, trim: true })
    descriptionAr: string;

    @Prop({ required: true, trim: true })
    descriptionEn: string;

    @Prop({ required: true, trim: true })
    type: string;

    @Prop({ required: false, trim: true })
    tabNameAr?: string;

    @Prop({ required: false, trim: true })
    tabNameEn?: string;

    @Prop({
        type: String,
        enum: Object.values(StepLayoutType),
        required: true,
    })
    layoutType: StepLayoutType;

    @Prop({ type: SchemaTypes.Mixed, required: true })
    data: Record<string, unknown>;

    // Many-to-One reference to Day (a single Day can have many Steps)
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: Day.name,
        required: true,
        index: true,
    })
    dayId: Types.ObjectId;

    @Prop({
        type: String,
        enum: Object.values(PhaseType),
        required: true,
        index: true,
    })
    phaseType: PhaseType;

    @Prop({ type: Number, required: true, min: 1, index: true })
    order: number;
}

export const StepSchema = SchemaFactory.createForClass(Step);

// Optimize querying steps belonging to a specific day in display order and enforce unique order per day
StepSchema.index({ dayId: 1, order: 1, createdAt: 1 });
StepSchema.index(
    { dayId: 1, order: 1 },
    { unique: true, partialFilterExpression: { order: { $type: 'number' } } },
);
