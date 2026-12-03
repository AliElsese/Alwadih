import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

export class UpdatePartDto {
    @ApiPropertyOptional({
        description: 'Updated Arabic name of the part.',
        example: 'الجزء الأول - المحدث',
    })
    @IsOptional()
    @IsString({ message: 'Arabic part name must be a valid string.' })
    @IsNotEmpty({ message: 'Arabic part name cannot be empty.' })
    partNameAr?: string;

    @ApiPropertyOptional({
        description: 'Updated English name of the part.',
        example: 'Part 1 - Updated',
    })
    @IsOptional()
    @IsString({ message: 'English part name must be a valid string.' })
    @IsNotEmpty({ message: 'English part name cannot be empty.' })
    partNameEn?: string;

    @ApiPropertyOptional({
        description: 'Updated display order of the part (starts at 1).',
        example: 2,
        minimum: 1,
    })
    @IsOptional()
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order?: number;
}

