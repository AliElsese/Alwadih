import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsBoolean,
    IsEnum,
    IsIn,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Matches,
    Max,
    MaxLength,
    Min,
    ValidateNested,
} from 'class-validator';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
    PrayerName,
} from '../../prayer-times/enums/prayer-times.enum.js';
import { ReminderMode, ReminderRecurrence } from '../enums/reminder.enum.js';

export class ReminderLocationDto {
    @ApiPropertyOptional({
        description: 'Human-readable location label displayed in UI.',
        example: 'القاهرة، مصر',
    })
    @IsOptional()
    @IsString({ message: 'Location label must be a valid string.' })
    @MaxLength(120, { message: 'Location label cannot exceed 120 characters.' })
    label?: string;

    @ApiProperty({ description: 'Latitude (-90 to 90).', example: 30.0444 })
    @Type(() => Number)
    @IsNumber({}, { message: 'lat must be a valid number.' })
    @Min(-90, { message: 'lat must be between -90 and 90.' })
    @Max(90, { message: 'lat must be between -90 and 90.' })
    lat: number;

    @ApiProperty({ description: 'Longitude (-180 to 180).', example: 31.2357 })
    @Type(() => Number)
    @IsNumber({}, { message: 'lng must be a valid number.' })
    @Min(-180, { message: 'lng must be between -180 and 180.' })
    @Max(180, { message: 'lng must be between -180 and 180.' })
    lng: number;
}

export class CreateReminderDto {
    @ApiProperty({
        description: 'Reminder mode: `PRAYER` (prayer-based) or `CUSTOM` (custom local time).',
        enum: ReminderMode,
        example: ReminderMode.PRAYER,
    })
    @IsEnum(ReminderMode, { message: 'mode must be PRAYER or CUSTOM.' })
    @IsNotEmpty({ message: 'mode is required.' })
    mode: ReminderMode;

    @ApiPropertyOptional({
        description: 'Whether this reminder is enabled (defaults to `true`).',
        example: true,
        default: true,
    })
    @IsOptional()
    @IsBoolean({ message: 'enabled must be a boolean value.' })
    enabled?: boolean;

    @ApiProperty({
        description: 'Valid IANA timezone identifier for this reminder (DST-aware).',
        example: 'Africa/Cairo',
    })
    @IsString({ message: 'timeZone must be a valid string.' })
    @IsNotEmpty({ message: 'timeZone is required.' })
    timeZone: string;

    // ─── PRAYER mode fields ───────────────────────────────────────────────────
    @ApiPropertyOptional({
        description: 'Required when `mode = PRAYER`. Exactly one prayer per reminder.',
        enum: PrayerName,
        example: PrayerName.FAJR,
    })
    @IsOptional()
    @IsEnum(PrayerName, { message: 'prayer must be one of: FAJR, DHUHR, ASR, MAGHRIB, ISHA.' })
    prayer?: PrayerName;

    @ApiPropertyOptional({
        description: 'Required when `mode = PRAYER`. `0` = at prayer time, `10` = 10 minutes after.',
        enum: [0, 10],
        example: 10,
    })
    @IsOptional()
    @Type(() => Number)
    @IsIn([0, 10], { message: 'offsetMinutes must be 0 or 10.' })
    offsetMinutes?: 0 | 10;

    @ApiPropertyOptional({
        description: 'Required when `mode = PRAYER`. Coordinates used by KAN-158 to resolve prayer times.',
        type: ReminderLocationDto,
    })
    @IsOptional()
    @ValidateNested()
    @Type(() => ReminderLocationDto)
    location?: ReminderLocationDto;

    @ApiPropertyOptional({
        description: 'Optional prayer calculation method for `PRAYER` mode (defaults to `EGYPTIAN`).',
        enum: PrayerCalculationMethod,
        example: PrayerCalculationMethod.EGYPTIAN,
    })
    @IsOptional()
    @IsEnum(PrayerCalculationMethod, {
        message: `calculationMethod must be one of: ${Object.values(PrayerCalculationMethod).join(', ')}.`,
    })
    calculationMethod?: PrayerCalculationMethod;

    @ApiPropertyOptional({
        description: 'Optional Asr juristic madhab for `PRAYER` mode (defaults to `SHAFI`).',
        enum: PrayerMadhab,
        example: PrayerMadhab.SHAFI,
    })
    @IsOptional()
    @IsEnum(PrayerMadhab, { message: 'madhab must be one of: SHAFI, HANAFI.' })
    madhab?: PrayerMadhab;

    // ─── CUSTOM mode fields ───────────────────────────────────────────────────
    @ApiPropertyOptional({
        description: 'Required when `mode = CUSTOM`. Local 24-hour time in `HH:mm` format.',
        example: '21:30',
    })
    @IsOptional()
    @IsString({ message: 'time must be a valid string.' })
    @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
        message: 'time must be in HH:mm (24-hour) format.',
    })
    time?: string;

    @ApiPropertyOptional({
        description: 'Recurrence for `CUSTOM` mode (defaults to `DAILY`).',
        enum: ReminderRecurrence,
        example: ReminderRecurrence.DAILY,
    })
    @IsOptional()
    @IsEnum(ReminderRecurrence, { message: 'recurrence must be DAILY.' })
    recurrence?: ReminderRecurrence;

    @ApiPropertyOptional({
        description: 'Optional user-facing name for `CUSTOM` reminders.',
        example: 'ورد المساء',
    })
    @IsOptional()
    @IsString({ message: 'name must be a valid string.' })
    @MaxLength(80, { message: 'name cannot exceed 80 characters.' })
    name?: string;
}
