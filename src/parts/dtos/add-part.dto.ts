import { ApiProperty } from "@nestjs/swagger";
import { IsInt, IsNotEmpty, IsString, Min } from "class-validator";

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

    @ApiProperty({
        description: 'Display order of the part (starts at 1).',
        example: 1,
        minimum: 1,
    })
    @IsInt({ message: 'Order must be an integer.' })
    @Min(1, { message: 'Order must be at least 1.' })
    order: number;
}