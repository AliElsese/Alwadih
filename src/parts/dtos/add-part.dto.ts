import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";

export class AddPartDto {
    @ApiProperty({
        description: 'Arabic name of the curriculum part (must be unique).',
        example: 'الجزء الأول',
    })
    @IsString({ message: 'Part name must be a valid string.' })
    @IsNotEmpty({ message: 'Part name is required.' })
    partNameAr: string;

    @ApiProperty({
        description: 'English name of the curriculum part (must be unique).',
        example: 'Part 1',
    })
    @IsString({ message: 'Part name must be a valid string.' })
    @IsNotEmpty({ message: 'Part name is required.' })
    partNameEn: string;
}