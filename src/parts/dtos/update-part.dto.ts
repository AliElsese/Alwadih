import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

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
}

