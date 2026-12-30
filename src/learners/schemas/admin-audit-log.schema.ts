import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import { AdminAuditAction } from '../enums/learner.enum.js';

@Schema({ timestamps: true })
export class AdminAuditLog extends Document {
    @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true, index: true })
    targetUserId: Types.ObjectId;

    @Prop({ type: SchemaTypes.ObjectId, ref: User.name, required: true, index: true })
    adminId: Types.ObjectId;

    @Prop({ type: String, enum: Object.values(AdminAuditAction), required: true })
    action: AdminAuditAction;

    @Prop({ type: String, default: null, trim: true })
    reason?: string | null;

    @Prop({ type: SchemaTypes.Mixed, default: null })
    changes?: Record<string, unknown> | null;
}

export const AdminAuditLogSchema = SchemaFactory.createForClass(AdminAuditLog);
AdminAuditLogSchema.index({ targetUserId: 1, createdAt: -1 });
