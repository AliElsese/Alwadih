import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsEnum,
    IsIn,
    IsOptional,
    IsString,
    Matches,
    MaxLength,
    ValidateNested,
} from 'class-validator';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
    PrayerName,
} from '../../prayer-times/enums/prayer-times.enum.js';
import { ReminderMode, ReminderRecurrence } from '../enums/reminder.enum.js';
import { ReminderLocationDto } from './create-reminder.dto.js';

export class UpdateReminderDto {
    @ApiPropertyOptional({
        description: 'Must match the existing reminder mode if provided. Changing mode on an existing reminder is rejected.',
        enum: ReminderMode,
    })
    @IsOptional()
    @IsEnum(ReminderMode, { message: 'mode must be PRAYER or CUSTOM.' })
    mode?: ReminderMode;

    @ApiPropertyOptional({ description: 'Enable or disable this reminder.', example: false })
    @IsOptional()
    @IsBoolean({ message: 'enabled must be a boolean value.' })
    enabled?: boolean;

    @ApiPropertyOptional({ description: 'Updated IANA timezone identifier.', example: 'Africa/Cairo' })
    @IsOptional()
    @IsString({ message: 'timeZone must be a valid string.' })
    timeZone?: string;

    @ApiPropertyOptional({ description: 'Updated prayer (PRAYER mode only).', enum: PrayerName })
    @IsOptional()
    @IsEnum(PrayerName, { message: 'prayer must be one of: FAJR, DHUHR, ASR, MAGHRIB, ISHA.' })
    prayer?: PrayerName;

    @ApiPropertyOptional({ description: 'Updated offset in minutes: 0 or 10 (PRAYER mode only).', enum: [0, 10] })
    @IsOptional()
    @Type(() => Number)
    @IsIn([0, 10], { message: 'offsetMinutes must be 0 or 10.' })
    offsetMinutes?: 0 | 10;

    @ApiPropertyOptional({ description: 'Updated location coordinates (PRAYER mode only).', type: ReminderLocationDto })
    @IsOptional()
    @ValidateNested()
    @Type(() => ReminderLocationDto)
    location?: ReminderLocationDto;

    @ApiPropertyOptional({ description: 'Updated calculation method (PRAYER mode only).', enum: PrayerCalculationMethod })
    @IsOptional()
    @IsEnum(PrayerCalculationMethod, {
        message: `calculationMethod must be one of: ${Object.values(PrayerCalculationMethod).join(', ')}.`,
    })
    calculationMethod?: PrayerCalculationMethod;

    @ApiPropertyOptional({ description: 'Updated madhab (PRAYER mode only).', enum: PrayerMadhab })
    @IsOptional()
    @IsEnum(PrayerMadhab, { message: 'madhab must be one of: SHAFI, HANAFI.' })
    madhab?: PrayerMadhab;

    @ApiPropertyOptional({ description: 'Updated local 24-hour time HH:mm (CUSTOM mode only).', example: '20:00' })
    @IsOptional()
    @IsString({ message: 'time must be a valid string.' })
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
        message: 'time must be in HH:mm (24-hour) format.',
    })
    time?: string;

    @ApiPropertyOptional({ description: 'Updated recurrence (CUSTOM mode only).', enum: ReminderRecurrence })
    @IsOptional()
    @IsEnum(ReminderRecurrence, { message: 'recurrence must be DAILY.' })
    recurrence?: ReminderRecurrence;

    @ApiPropertyOptional({ description: 'Updated optional name (CUSTOM mode only). Send empty string to clear.', example: 'ورد الفجر' })
    @IsOptional()
    @IsString({ message: 'name must be a valid string.' })
    @MaxLength(80, { message: 'name cannot exceed 80 characters.' })
    name?: string;
}
