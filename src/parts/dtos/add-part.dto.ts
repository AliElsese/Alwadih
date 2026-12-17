import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator";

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