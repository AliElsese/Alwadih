import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { IsArabicText, IsEnglishText } from "../../common/validators/language-text.validator.js";

export class AddPartDto {
    @ApiProperty({
        description: 'Arabic name of the curriculum part (must be unique, Arabic text and Arabic digits only).',
        example: 'الجزء الأول',
    })
    @IsString({ message: 'Part name must be a valid string.' })
    @IsNotEmpty({ message: 'Part name is required.' })
    @IsArabicText({ message: 'Arabic part name must contain Arabic text and Arabic digits only.' })
    partNameAr: string;

    @ApiProperty({
        description: 'English name of the curriculum part (must be unique, English text and English digits only).',
        example: 'Part 1',
    })
    @IsString({ message: 'Part name must be a valid string.' })
    @IsNotEmpty({ message: 'Part name is required.' })
    @IsEnglishText({ message: 'English part name must contain English text and English digits only.' })
    partNameEn: string;

    @ApiPropertyOptional({
        description: 'Display order of the part (starts at 1). Omit to auto-increment; if already taken, shifts existing items down.',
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