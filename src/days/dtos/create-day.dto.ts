import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
    ArrayNotEmpty,
    ArrayUnique,
    IsArray,
    IsBoolean,
    IsEnum,
    IsInt,
    IsMongoId,
    IsNotEmpty,
    IsOptional,
    IsString,
    Min,
} from 'class-validator';
import { DayPattern } from '../enums/day-pattern.enum.js';
import { PhaseType } from '../enums/phase-type.enum.js';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class CreateDayDto {
    @ApiProperty({ description: 'Arabic day name (Arabic text and Arabic digits only).', example: 'اليوم الأول' })
    @IsString({ message: 'Arabic day name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic day name is required.' })
    @IsArabicText({ message: 'Arabic day name must contain Arabic text and Arabic digits only.' })
    nameAr: string;

    @ApiProperty({ description: 'English day name (English text and English digits only).', example: 'Day 1' })
    @IsString({ message: 'English day name must be a valid string.' })
    @IsNotEmpty({ message: 'English day name is required.' })
    @IsEnglishText({ message: 'English day name must contain English text and English digits only.' })
    nameEn: string;

    @ApiProperty({ description: 'Arabic hint for the day (Arabic text and Arabic digits only).', example: 'التعرف على حروف الحلق' })
    @IsString({ message: 'Arabic hint must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic hint is required.' })
    @IsArabicText({ message: 'Arabic hint must contain Arabic text and Arabic digits only.' })
    hintAr: string;

    @ApiProperty({ description: 'English hint for the day (English text and English digits only).', example: 'Learn throat letters' })
    @IsString({ message: 'English hint must be a valid string.' })
    @IsNotEmpty({ message: 'English hint is required.' })
    @IsEnglishText({ message: 'English hint must contain English text and English digits only.' })
    hintEn: string;

    @ApiProperty({ description: 'Arabic header banner text (Arabic text and Arabic digits only).', example: 'أهلاً بك في اليوم الأول' })
    @IsString({ message: 'Arabic header text must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic header text is required.' })
    @IsArabicText({ message: 'Arabic header text must contain Arabic text and Arabic digits only.' })
    headerTextAr: string;

    @ApiProperty({ description: 'English header banner text (English text and English digits only).', example: 'Welcome to Day 1' })
    @IsString({ message: 'English header text must be a valid string.' })
    @IsNotEmpty({ message: 'English header text is required.' })
    @IsEnglishText({ message: 'English header text must contain English text and English digits only.' })
    headerTextEn: string;

    @ApiProperty({ description: 'Arabic learning objective/purpose of the day (Arabic text and Arabic digits only).', example: 'إتقان نطق حروف الحلق' })
    @IsString({ message: 'Arabic purpose must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic purpose is required.' })
    @IsArabicText({ message: 'Arabic purpose must contain Arabic text and Arabic digits only.' })
    purposeAr: string;

    @ApiProperty({ description: 'English learning objective/purpose of the day (English text and English digits only).', example: 'Master pronunciation of throat letters' })
    @IsString({ message: 'English purpose must be a valid string.' })
    @IsNotEmpty({ message: 'English purpose is required.' })
    @IsEnglishText({ message: 'English purpose must contain English text and English digits only.' })
    purposeEn: string;

    @ApiProperty({ description: 'Starting page number of the day (minimum 1).', example: 1, minimum: 1 })
    @IsInt({ message: 'fromPage must be an integer.' })
    @Min(1, { message: 'fromPage must be at least 1.' })
    fromPage: number;

    @ApiProperty({ description: 'Ending page number of the day (must be >= fromPage).', example: 3, minimum: 1 })
    @IsInt({ message: 'toPage must be an integer.' })
    @Min(1, { message: 'toPage must be at least 1.' })
    toPage: number;

    @ApiProperty({
        description: 'Day pattern determining which step layouts are allowed for this day.',
        enum: DayPattern,
        example: DayPattern.PATTERN_1,
    })
    @IsEnum(DayPattern, { message: 'Pattern must be a valid DayPattern (PATTERN_1 through PATTERN_16).' })
    @IsNotEmpty({ message: 'Day pattern is required.' })
    pattern: DayPattern;

    @ApiProperty({
        description: 'List of phases included in this day (LEARNING, EXAMPLES, TRAINING).',
        enum: PhaseType,
        isArray: true,
        example: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
    })
    @IsArray({ message: 'dayPhases must be an array.' })
    @ArrayNotEmpty({ message: 'dayPhases must contain at least one phase.' })
    @ArrayUnique({ message: 'dayPhases cannot contain duplicate values.' })
    @IsEnum(PhaseType, {
        each: true,
        message: 'Each phase in dayPhases must be LEARNING, EXAMPLES, or TRAINING.',
    })
    dayPhases: PhaseType[];

    @ApiPropertyOptional({ description: 'Expected completion duration in minutes (defaults to 15).', example: 15, default: 15, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Expected time in minutes must be an integer.' })
    @Min(1, { message: 'Expected time in minutes must be at least 1.' })
    expectedTime?: number;

    @ApiPropertyOptional({ description: 'Whether the day is published and visible in the user learning journey (defaults to true).', example: true, default: true })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;

    @ApiProperty({ description: 'Parent Lesson MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Lesson ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Lesson ID is required.' })
    lessonId: string;

    @ApiPropertyOptional({
        description: 'Display order of the day inside its lesson (starts at 1). Omit to auto-increment; if already taken, shifts existing items down.',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;

    @ApiPropertyOptional({
        description: 'Set to `true` to confirm an out-of-sequence `order` after receiving an `ORDER_GAP_WARNING`.',
        example: false,
    })
    @IsOptional()
    @IsBoolean({ message: 'confirmOrder must be a boolean value.' })
    confirmOrder?: boolean;
}
