import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { PartColor } from '../enums/part-color.enum.js';

@Schema({ timestamps: true })
export class Part extends Document {
    @Prop({ required: true })
    partNameAr: string;

    @Prop({ required: true })
    partNameEn: string;

    @Prop({ type: String, enum: Object.values(PartColor) })
    color?: PartColor;

    @Prop({ type: Number, required: true, min: 1, index: true })
    order: number;
}

export const PartSchema = SchemaFactory.createForClass(Part);

// Optimize querying parts in display order, name uniqueness checks, and enforce unique order
PartSchema.index({ order: 1, createdAt: 1 });
PartSchema.index({ partNameAr: 1 });
PartSchema.index({ partNameEn: 1 });
PartSchema.index(
    { order: 1 },
    { unique: true, partialFilterExpression: { order: { $type: 'number' } } },
);
