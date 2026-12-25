import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class UpdateLessonDto {
    @ApiPropertyOptional({ description: 'Updated Arabic lesson name (Arabic text and Arabic digits only).', example: 'الدرس الأول - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic lesson name cannot be empty.' })
    @IsArabicText({ message: 'Arabic lesson name must contain Arabic text and Arabic digits only.' })
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Updated English lesson name (English text and English digits only).', example: 'Lesson 1 - Updated' })
    @IsOptional()
    @IsString({ message: 'English lesson name must be a valid string.' })
    @IsNotEmpty({ message: 'English lesson name cannot be empty.' })
    @IsEnglishText({ message: 'English lesson name must contain English text and English digits only.' })
    nameEn?: string;

    @ApiPropertyOptional({ description: 'Optional Part MongoDB ObjectId to validate that the target unit belongs to this part.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;

    @ApiPropertyOptional({ description: 'Move lesson to another Unit ObjectId.', example: '674123abc456def789012346' })
    @IsOptional()
    @IsMongoId({ message: 'Unit ID must be a valid MongoDB ObjectId.' })
    unitId?: string;

    @ApiPropertyOptional({ description: 'Updated starting page number (minimum 1).', example: 2, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'fromPage must be an integer.' })
    @Min(1, { message: 'fromPage must be at least 1.' })
    fromPage?: number;

    @ApiPropertyOptional({ description: 'Updated ending page number (must be >= fromPage).', example: 8, minimum: 1 })
    @IsOptional()
    @IsInt({ message: 'toPage must be an integer.' })
    @Min(1, { message: 'toPage must be at least 1.' })
    toPage?: number;

    @ApiPropertyOptional({ description: 'Publish or unpublish the lesson.', example: false })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;

    @ApiPropertyOptional({ description: 'Updated display order of the lesson (starts at 1). Shifts sibling items automatically.', example: 2, minimum: 1 })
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
