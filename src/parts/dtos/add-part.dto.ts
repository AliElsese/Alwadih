import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { IsArabicText, IsEnglishText } from '../../common/validators/language-text.validator.js';
import { PartColor } from '../enums/part-color.enum.js';

export class AddPartDto {
    @ApiProperty({
        description: 'Arabic name of the curriculum part (must be unique, Arabic text only).',
        example: 'الجزء الأول',
    })
    @IsString({ message: 'Part name must be a valid string.' })
    @IsNotEmpty({ message: 'Part name is required.' })
    @IsArabicText({ message: 'Arabic part name must contain Arabic text only.' })
    partNameAr: string;

    @ApiProperty({
        description: 'English name of the curriculum part (must be unique, English text only).',
        example: 'Part 1',
    })
    @IsString({ message: 'Part name must be a valid string.' })
    @IsNotEmpty({ message: 'Part name is required.' })
    @IsEnglishText({ message: 'English part name must contain English text only.' })
    partNameEn: string;

    @ApiProperty({
        description: 'Theme color of the curriculum part.',
        enum: PartColor,
        example: PartColor.RED,
    })
    @IsNotEmpty({ message: 'Part color is required.' })
    @IsEnum(PartColor, { message: 'Part color must be one of: GREEN, RED, BLUE.' })
    color: PartColor;

    @ApiPropertyOptional({
        description: 'Display order of the part (starts at 1). Omit to auto-increment; must be unique if provided.',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;
}
