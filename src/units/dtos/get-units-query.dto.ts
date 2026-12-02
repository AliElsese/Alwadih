import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class GetUnitsQueryDto {
    @ApiPropertyOptional({
        description: 'Optional Part MongoDB ObjectId to filter units.',
        example: '674123abc456def789012345',
    })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;
}