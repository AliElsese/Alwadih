import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class CreateLessonDto {
    @ApiProperty({ description: 'Arabic lesson name (unique within unit, Arabic text and Arabic digits only).', example: 'الدرس الأول: الحروف الحلقية' })
    @IsString({ message: 'Arabic lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic lesson name is required.' })
    @IsArabicText({ message: 'Arabic lesson name must contain Arabic text and Arabic digits only.' })
    nameAr: string;

    @ApiProperty({ description: 'English lesson name (unique within unit, English text and English digits only).', example: 'Lesson 1: Throat Letters' })
    @IsString({ message: 'English lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'English lesson name is required.' })
    @IsEnglishText({ message: 'English lesson name must contain English text and English digits only.' })
    nameEn: string;

    @ApiProperty({ description: 'Parent Part MongoDB ObjectId (used to validate that the unit belongs to this part; not stored on Lesson).', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Part ID is required.' })
    partId: string;

    @ApiProperty({ description: 'Parent Unit MongoDB ObjectId (must belong to the provided partId).', example: '674123abc456def789012346' })
    @IsMongoId({ message: 'Unit ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Unit ID is required.' })
    unitId: string;

    @ApiProperty({ description: 'Starting page number of the lesson (minimum 1).', example: 1, minimum: 1 })
    @IsInt({ message: 'fromPage must be an integer.' })
    @Min(1, { message: 'fromPage must be at least 1.' })
    fromPage: number;

    @ApiProperty({ description: 'Ending page number of the lesson (must be >= fromPage).', example: 5, minimum: 1 })
    @IsInt({ message: 'toPage must be an integer.' })
    @Min(1, { message: 'toPage must be at least 1.' })
    toPage: number;

    @ApiPropertyOptional({ description: 'Whether the lesson is published and visible in the user learning journey.', example: true, default: true })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;

    @ApiPropertyOptional({
        description: 'Display order of the lesson inside its unit (starts at 1). Omit to auto-increment; if already taken, shifts existing items down.',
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
