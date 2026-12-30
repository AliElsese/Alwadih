import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import {
    DevicePlatform,
    NotificationPermissionStatus,
} from '../enums/reminder.enum.js';

@Schema({ timestamps: true })
export class UserDevice extends Document {
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: User.name,
        required: true,
        index: true,
    })
    userId: Types.ObjectId;

    @Prop({ type: String, required: true, trim: true })
    deviceId: string;

    @Prop({
        type: String,
        enum: Object.values(DevicePlatform),
        required: true,
    })
    platform: DevicePlatform;

    @Prop({ type: String, default: null })
    pushToken: string | null;

    @Prop({
        type: String,
        enum: Object.values(NotificationPermissionStatus),
        default: NotificationPermissionStatus.UNKNOWN,
    })
    notificationPermission: NotificationPermissionStatus;

    @Prop({ type: Boolean, default: true })
    isActive: boolean;

    @Prop({ type: Date, default: () => new Date() })
    lastSeenAt: Date;
}

export const UserDeviceSchema = SchemaFactory.createForClass(UserDevice);

UserDeviceSchema.index({ userId: 1, deviceId: 1 }, { unique: true });
UserDeviceSchema.index({ userId: 1, isActive: 1 });
