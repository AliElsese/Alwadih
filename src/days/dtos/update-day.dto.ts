import { ApiPropertyOptional } from '@nestjs/swagger';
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

export class UpdateDayDto {
    @ApiPropertyOptional({ description: 'Updated Arabic day name (Arabic text and Arabic digits only).', example: 'اليوم الأول - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic day name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic day name cannot be empty.' })
    @IsArabicText({ message: 'Arabic day name must contain Arabic text and Arabic digits only.' })
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Updated English day name (English text and English digits only).', example: 'Day 1 - Updated' })
    @IsOptional()
    @IsString({ message: 'English day name must be a valid string.' })
    @IsNotEmpty({ message: 'English day name cannot be empty.' })
    @IsEnglishText({ message: 'English day name must contain English text and English digits only.' })
    nameEn?: string;

    @ApiPropertyOptional({ description: 'Updated Arabic hint (Arabic text and Arabic digits only).', example: 'تلميح محدث' })
    @IsOptional()
    @IsString({ message: 'Arabic hint must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic hint cannot be empty.' })
    @IsArabicText({ message: 'Arabic hint must contain Arabic text and Arabic digits only.' })
    hintAr?: string;

    @ApiPropertyOptional({ description: 'Updated English hint (English text and English digits only).', example: 'Updated hint' })
    @IsOptional()
    @IsString({ message: 'English hint must be a valid string.' })
    @IsNotEmpty({ message: 'English hint cannot be empty.' })
    @IsEnglishText({ message: 'English hint must contain English text and English digits only.' })
    hintEn?: string;

    @ApiPropertyOptional({ description: 'Updated Arabic header text (Arabic text and Arabic digits only).', example: 'عنوان محدث' })
    @IsOptional()
    @IsString({ message: 'Arabic header text must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic header text cannot be empty.' })
    @IsArabicText({ message: 'Arabic header text must contain Arabic text and Arabic digits only.' })
    headerTextAr?: string;

    @ApiPropertyOptional({ description: 'Updated English header text (English text and English digits only).', example: 'Updated header' })
    @IsOptional()
    @IsString({ message: 'English header text must be a valid string.' })
    @IsNotEmpty({ message: 'English header text cannot be empty.' })
    @IsEnglishText({ message: 'English header text must contain English text and English digits only.' })
    headerTextEn?: string;

    @ApiPropertyOptional({ description: 'Updated Arabic day learning purpose (Arabic text and Arabic digits only).', example: 'هدف محدث' })
    @IsOptional()
    @IsString({ message: 'Arabic purpose must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic purpose cannot be empty.' })
    @IsArabicText({ message: 'Arabic purpose must contain Arabic text and Arabic digits only.' })
    purposeAr?: string;

    @ApiPropertyOptional({ description: 'Updated English day learning purpose (English text and English digits only).', example: 'Updated purpose' })
    @IsOptional()
    @IsString({ message: 'English purpose must be a valid string.' })
    @IsNotEmpty({ message: 'English purpose cannot be empty.' })
    @IsEnglishText({ message: 'English purpose must contain English text and English digits only.' })
    purposeEn?: string;

    @ApiPropertyOptional({ description: 'Updated starting page number (minimum 1).', example: 2, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'fromPage must be an integer.' })
    @Min(1, { message: 'fromPage must be at least 1.' })
    fromPage?: number;

    @ApiPropertyOptional({ description: 'Updated ending page number (must be >= fromPage).', example: 4, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'toPage must be an integer.' })
    @Min(1, { message: 'toPage must be at least 1.' })
    toPage?: number;

    @ApiPropertyOptional({
        description: 'Updated day pattern determining which step layouts are allowed.',
        enum: DayPattern,
        example: DayPattern.PATTERN_1,
    })
    @IsOptional()
    @IsEnum(DayPattern, { message: 'Pattern must be a valid DayPattern (PATTERN_1 through PATTERN_16).' })
    pattern?: DayPattern;

    @ApiPropertyOptional({
        description: 'Updated list of phases for this day (LEARNING, EXAMPLES, TRAINING).',
        enum: PhaseType,
        isArray: true,
        example: [PhaseType.LEARNING, PhaseType.TRAINING],
    })
    @IsOptional()
    @IsArray({ message: 'dayPhases must be an array.' })
    @ArrayNotEmpty({ message: 'dayPhases must contain at least one phase.' })
    @ArrayUnique({ message: 'dayPhases cannot contain duplicate values.' })
    @IsEnum(PhaseType, {
        each: true,
        message: 'Each phase in dayPhases must be LEARNING, EXAMPLES, or TRAINING.',
    })
    dayPhases?: PhaseType[];

    @ApiPropertyOptional({ description: 'Updated expected duration in minutes.', example: 20, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'Expected time in minutes must be an integer.' })
    @Min(1, { message: 'Expected time in minutes must be at least 1.' })
    expectedTime?: number;

    @ApiPropertyOptional({ description: 'Publish or unpublish the day in the user learning journey.', example: false })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;

    @ApiPropertyOptional({ description: 'Move day to another Lesson ObjectId.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Lesson ID must be a valid MongoDB ObjectId.' })
    lessonId?: string;

    @ApiPropertyOptional({ description: 'Updated display order of the day (starts at 1). Shifts sibling items automatically.', example: 2, minimum: 1 })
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
