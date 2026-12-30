import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsEnum,
    IsNotEmpty,
    IsNumber,
    IsOptional,
    IsString,
    Matches,
    Max,
    Min,
} from 'class-validator';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
} from '../enums/prayer-times.enum.js';

export class GetPrayerTimesQueryDto {
    @ApiPropertyOptional({
        description: 'Latitude of the learner location (-90 to 90). Pass here or via `X-Latitude` header — never falls back to a default city.',
        example: 24.688,
        minimum: -90,
        maximum: 90,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'lat must be a valid number.' })
    @Min(-90, { message: 'lat must be between -90 and 90.' })
    @Max(90, { message: 'lat must be between -90 and 90.' })
    lat?: number;

    @ApiPropertyOptional({
        description: 'Longitude of the learner location (-180 to 180). Pass here or via `X-Longitude` header — never falls back to a default city.',
        example: 46.722,
        minimum: -180,
        maximum: 180,
    })
    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: 'lng must be a valid number.' })
    @Min(-180, { message: 'lng must be between -180 and 180.' })
    @Max(180, { message: 'lng must be between -180 and 180.' })
    lng?: number;

    @ApiProperty({
        description: 'Valid IANA timezone identifier for the learner location (DST-aware).',
        example: 'Africa/Cairo',
    })
    @IsString({ message: 'timeZone must be a valid string.' })
    @IsNotEmpty({ message: 'timeZone is required.' })
    timeZone: string;

    @ApiPropertyOptional({
        description: 'Local calendar date in YYYY-MM-DD format. Defaults to today in the requested timeZone.',
        example: '2026-12-30',
    })
    @IsOptional()
    @IsString({ message: 'date must be a valid string.' })
    @Matches(/^\d{4}-\d{2}-\d{2}$/, {
        message: 'date must be in YYYY-MM-DD format.',
    })
    date?: string;

    @ApiPropertyOptional({
        description: 'Approved prayer-time calculation method (defaults to EGYPTIAN).',
        enum: PrayerCalculationMethod,
        default: PrayerCalculationMethod.EGYPTIAN,
        example: PrayerCalculationMethod.EGYPTIAN,
    })
    @IsOptional()
    @IsEnum(PrayerCalculationMethod, {
        message: `method must be one of: ${Object.values(PrayerCalculationMethod).join(', ')}.`,
    })
    method?: PrayerCalculationMethod;

    @ApiPropertyOptional({
        description: 'Asr juristic madhab (defaults to SHAFI).',
        enum: PrayerMadhab,
        default: PrayerMadhab.SHAFI,
        example: PrayerMadhab.SHAFI,
    })
    @IsOptional()
    @IsEnum(PrayerMadhab, {
        message: `madhab must be one of: ${Object.values(PrayerMadhab).join(', ')}.`,
    })
    madhab?: PrayerMadhab;
}
