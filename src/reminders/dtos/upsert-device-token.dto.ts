import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import {
    DevicePlatform,
    NotificationPermissionStatus,
} from '../enums/reminder.enum.js';

export class UpsertDeviceTokenDto {
    @ApiProperty({
        description: 'Stable client-generated device identifier (supports multiple devices per learner).',
        example: 'ios-device-uuid-001',
    })
    @IsString({ message: 'deviceId must be a valid string.' })
    @IsNotEmpty({ message: 'deviceId is required.' })
    @MaxLength(200, { message: 'deviceId cannot exceed 200 characters.' })
    deviceId: string;

    @ApiProperty({
        description: 'Device OS platform.',
        enum: DevicePlatform,
        example: DevicePlatform.ANDROID,
    })
    @IsEnum(DevicePlatform, { message: 'platform must be one of: ios, android, web.' })
    @IsNotEmpty({ message: 'platform is required.' })
    platform: DevicePlatform;

    @ApiPropertyOptional({
        description: 'Firebase Cloud Messaging (FCM) registration token. Omit or null when permission is denied/deferred.',
        example: 'fcm-token-placeholder',
    })
    @IsOptional()
    @IsString({ message: 'pushToken must be a valid string.' })
    pushToken?: string | null;

    @ApiProperty({
        description: 'Current OS notification permission state on this device.',
        enum: NotificationPermissionStatus,
        example: NotificationPermissionStatus.GRANTED,
    })
    @IsEnum(NotificationPermissionStatus, {
        message: 'notificationPermission must be one of: GRANTED, DENIED, DEFERRED, UNKNOWN.',
    })
    @IsNotEmpty({ message: 'notificationPermission is required.' })
    notificationPermission: NotificationPermissionStatus;
}
