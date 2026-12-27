import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';
import { PartColor } from '../enums/part-color.enum.js';

export class UpdatePartDto {
    @ApiPropertyOptional({
        description: 'Updated Arabic name of the part (Arabic text only).',
        example: 'الجزء الأول - المحدث',
    })
    @IsOptional()
    @IsString({ message: 'Arabic part name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic part name cannot be empty.' })
    @IsArabicText({ message: 'Arabic part name must contain Arabic text only.' })
    partNameAr?: string;

    @ApiPropertyOptional({
        description: 'Updated English name of the part (English text only).',
        example: 'Part 1 - Updated',
    })
    @IsOptional()
    @IsString({ message: 'English part name must be a valid string.' })
    @IsNotEmpty({ message: 'English part name cannot be empty.' })
    @IsEnglishText({ message: 'English part name must contain English text only.' })
    partNameEn?: string;

    @ApiPropertyOptional({
        description: 'Updated theme color of the curriculum part.',
        enum: PartColor,
        example: PartColor.BLUE,
    })
    @IsOptional()
    @IsEnum(PartColor, { message: 'Part color must be one of: GREEN, RED, BLUE.' })
    color?: PartColor;

    @ApiPropertyOptional({
        description: 'Updated display order of the part (starts at 1). Must be unique if provided.',
        example: 2,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;
}
