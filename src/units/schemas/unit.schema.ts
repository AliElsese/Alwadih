import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, SchemaTypes, Types } from "mongoose";
import { Part } from "../../parts/schemas/part.schema.js";

@Schema({ timestamps: true })
export class Unit extends Document {
    @Prop({ required: true, trim: true })
    nameAr: string;

    @Prop({ required: true, trim: true })
    nameEn: string;

    @Prop({ required: true, trim: true })
    labelAr: string;

    @Prop({ required: true, trim: true })
    labelEn: string;

    // Many-to-One reference to Part (a single Part can have many Units)
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: Part.name,
        required: true,
        index: true,
    })
    partId: Types.ObjectId;

    @Prop({
        type: Boolean,
        default: true,
        index: true,
    })
    isPublished: boolean;

    @Prop({ type: Number, required: true, min: 1, index: true })
    order: number;
}

export const UnitSchema = SchemaFactory.createForClass(Unit);

// Optimize querying units belonging to a specific part in display order and enforce unique order per part
UnitSchema.index({ partId: 1, order: 1, createdAt: 1 });
UnitSchema.index(
    { partId: 1, order: 1 },
    { unique: true, partialFilterExpression: { order: { $type: 'number' } } },
);