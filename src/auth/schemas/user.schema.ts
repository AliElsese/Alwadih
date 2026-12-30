import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, SchemaTypes, Types } from "mongoose";
import { UserRole } from "../enums/auth.enum.js";

@Schema({ timestamps: true })
export class User extends Document {
    @Prop({ required: true })
    name: string;

    @Prop({ required: true, unique: true })
    email: string;

    @Prop({ required: false })
    password?: string;

    @Prop({
        type: String,
        enum: Object.values(UserRole),
        default: UserRole.USER,
        index: true,
    })
    role: UserRole;

    @Prop({ required: false })
    googleId?: string;

    @Prop({ required: false })
    avatar?: string;

    // Learner saved IANA account timezone (applies prospectively for streaks)
    @Prop({ type: String, required: false, default: null })
    timezone?: string | null;

    // Account verification OTP
    @Prop()
    otp?: string;

    @Prop()
    otpExpiresAt?: Date;

    @Prop({ default: false })
    isVerified: boolean;

    // Forgot password OTP & Reset session
    @Prop()
    resetOtp?: string;

    @Prop()
    resetOtpExpiresAt?: Date;

    @Prop()
    resetToken?: string;

    @Prop()
    resetTokenExpiresAt?: Date;

    @Prop({ default: true, index: true })
    isActive: boolean;

    @Prop({ type: Date, default: null })
    deactivatedAt?: Date | null;

    @Prop({ type: SchemaTypes.ObjectId, ref: 'User', default: null })
    deactivatedBy?: Types.ObjectId | null;

    @Prop({ type: Date, default: null })
    reactivatedAt?: Date | null;

    @Prop({ type: SchemaTypes.ObjectId, ref: 'User', default: null })
    reactivatedBy?: Types.ObjectId | null;

    @Prop({ default: 0 })
    tokenVersion: number;

    // OTP rate limiting & brute-force protection
    @Prop({ default: 0 })
    otpFailedAttempts: number;

    @Prop()
    otpBlockedUntil?: Date;

    @Prop()
    otpLastSentAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);
