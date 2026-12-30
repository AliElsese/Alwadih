import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes, Types } from 'mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
    PrayerName,
} from '../../prayer-times/enums/prayer-times.enum.js';
import {
    ReminderMode,
    ReminderRecurrence,
    ReminderScheduleStatus,
} from '../enums/reminder.enum.js';

export interface ReminderLocation {
    label?: string;
    lat: number;
    lng: number;
}

@Schema({ timestamps: true })
export class Reminder extends Document {
    @Prop({
        type: SchemaTypes.ObjectId,
        ref: User.name,
        required: true,
        index: true,
    })
    userId: Types.ObjectId;

    @Prop({
        type: String,
        enum: Object.values(ReminderMode),
        required: true,
    })
    mode: ReminderMode;

    @Prop({ type: Boolean, default: true })
    enabled: boolean;

    @Prop({ type: String, required: true })
    timeZone: string;

    // ─── PRAYER mode fields ───────────────────────────────────────────────────
    @Prop({ type: String, enum: Object.values(PrayerName) })
    prayer?: PrayerName;

    @Prop({ type: Number, enum: [0, 10] })
    offsetMinutes?: 0 | 10;

    @Prop({
        type: {
            label: { type: String, trim: true },
            lat: { type: Number, required: true },
            lng: { type: Number, required: true },
        },
        _id: false,
    })
    location?: ReminderLocation;

    @Prop({ type: String, enum: Object.values(PrayerCalculationMethod) })
    calculationMethod?: PrayerCalculationMethod;

    @Prop({ type: String, enum: Object.values(PrayerMadhab) })
    madhab?: PrayerMadhab;

    // ─── CUSTOM mode fields ───────────────────────────────────────────────────
    @Prop({ type: String })
    time?: string; // HH:mm (24h local time)

    @Prop({ type: String, enum: Object.values(ReminderRecurrence) })
    recurrence?: ReminderRecurrence;

    @Prop({ type: String, trim: true })
    name?: string;

    // ─── Server-managed delivery schedule state ───────────────────────────────
    @Prop({ type: Date, default: null })
    nextFireAt: Date | null;

    @Prop({ type: Date, default: null })
    lastFiredAt: Date | null;

    @Prop({
        type: String,
        enum: Object.values(ReminderScheduleStatus),
        default: ReminderScheduleStatus.SCHEDULED,
    })
    scheduleStatus: ReminderScheduleStatus;

    @Prop({ type: String, default: null })
    lastScheduleError: string | null;
}

export const ReminderSchema = SchemaFactory.createForClass(Reminder);

ReminderSchema.index({ userId: 1, createdAt: 1 });
ReminderSchema.index({ enabled: 1, nextFireAt: 1 });
