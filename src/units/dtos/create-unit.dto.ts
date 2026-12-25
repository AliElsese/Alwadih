import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsMongoId, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';

export class CreateUnitDto {
    @ApiProperty({ description: 'Arabic name of the unit (Arabic text and Arabic digits only).', example: 'مخارج الحروف' })
    @IsString({ message: 'Arabic name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic name is required.' })
    @IsArabicText({ message: 'Arabic name must contain Arabic text and Arabic digits only.' })
    nameAr: string;

    @ApiProperty({ description: 'English name of the unit (English text and English digits only).', example: 'Articulation Points' })
    @IsString({ message: 'English name must be a valid string.' })
    @IsNotEmpty({ message: 'English name is required.' })
    @IsEnglishText({ message: 'English name must contain English text and English digits only.' })
    nameEn: string;

    @ApiProperty({ description: 'Parent Part MongoDB ObjectId.', example: '674123abc456def789012345' })
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    @IsNotEmpty({ message: 'Part ID is required.' })
    partId: string;

    @ApiPropertyOptional({
        description: 'Whether this unit is published in the user learning journey (defaults to `true`).',
        example: true,
        default: true,
    })
    @IsOptional()
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;

    @ApiPropertyOptional({
        description: 'Display order of the unit inside its part (starts at 1). Omit to auto-increment; if already taken, shifts existing items down.',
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