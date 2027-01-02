import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class GetDayPatternsQueryDto {
    @ApiPropertyOptional({
        description:
            'Optional Part MongoDB ObjectId to filter patterns belonging to that part (Part 1 -> PATTERN_17..PATTERN_18, Part 2 -> PATTERN_1..PATTERN_7, Part 3 -> PATTERN_8..PATTERN_16).',
        example: '674123abc456def789012346',
    })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;
}
