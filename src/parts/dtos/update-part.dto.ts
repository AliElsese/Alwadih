import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";
import { IsArabicText, IsEnglishText } from "../../common/validators/language-text.validator.js";

export class UpdatePartDto {
    @ApiPropertyOptional({
        description: 'Updated Arabic name of the part (Arabic text and Arabic digits only).',
        example: 'الجزء الأول - المحدث',
    })
    @IsOptional()
    @IsString({ message: 'Arabic part name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic part name cannot be empty.' })
    @IsArabicText({ message: 'Arabic part name must contain Arabic text and Arabic digits only.' })
    partNameAr?: string;

    @ApiPropertyOptional({
        description: 'Updated English name of the part (English text and English digits only).',
        example: 'Part 1 - Updated',
    })
    @IsOptional()
    @IsString({ message: 'English part name must be a valid string.' })
    @IsNotEmpty({ message: 'English part name cannot be empty.' })
    @IsEnglishText({ message: 'English part name must contain English text and English digits only.' })
    partNameEn?: string;

    @ApiPropertyOptional({
        description: 'Updated display order of the part (starts at 1). Shifts sibling items automatically.',
        example: 2,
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

