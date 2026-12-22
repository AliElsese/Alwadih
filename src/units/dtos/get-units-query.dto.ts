import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class GetUnitsQueryDto extends PaginationQueryDto {
    @ApiPropertyOptional({
        description: 'Optional Part MongoDB ObjectId to filter units.',
        example: '674123abc456def789012345',
    })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;
}