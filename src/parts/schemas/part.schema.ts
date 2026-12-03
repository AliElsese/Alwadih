import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";

@Schema({ timestamps: true })
export class Part extends Document {
    @Prop({ required: true })
    partNameAr: string;

    @Prop({ required: true })
    partNameEn: string;

    @Prop({ type: Number, required: true, min: 1, index: true })
    order: number;
}

export const PartSchema = SchemaFactory.createForClass(Part);

// Optimize querying parts in display order and enforce unique order
PartSchema.index({ order: 1, createdAt: 1 });
PartSchema.index(
    { order: 1 },
    { unique: true, partialFilterExpression: { order: { $type: 'number' } } },
);