import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class UpdateUnitDto {
    @ApiPropertyOptional({ description: 'Updated Arabic name (Arabic text and Arabic digits only).', example: 'مخارج الحروف - معدل' })
    @IsOptional()
    @IsString({ message: 'Arabic name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic name cannot be empty.' })
    @IsArabicText({ message: 'Arabic name must contain Arabic text and Arabic digits only.' })
    nameAr?: string;

    @ApiPropertyOptional({ description: 'Updated English name (English text and English digits only).', example: 'Articulation Points - Updated' })
    @IsOptional()
    @IsString({ message: 'English name must be a valid string.' })
    @IsNotEmpty({ message: 'English name cannot be empty.' })
    @IsEnglishText({ message: 'English name must contain English text and English digits only.' })
    nameEn?: string;

    @ApiPropertyOptional({ description: 'Move unit to another Part ObjectId.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;

    @ApiPropertyOptional({ description: 'Publish or unpublish the unit.', example: false })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;

    @ApiPropertyOptional({ description: 'Updated display order of the unit (starts at 1). Shifts sibling items automatically.', example: 2, minimum: 1 })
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