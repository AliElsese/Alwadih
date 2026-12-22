import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class GetLessonsQueryDto extends PaginationQueryDto {
    @ApiPropertyOptional({ description: 'Optional Part MongoDB ObjectId to filter lessons belonging to units in this part.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;

    @ApiPropertyOptional({ description: 'Optional Unit MongoDB ObjectId to filter lessons.', example: '674123abc456def789012346' })
    @IsOptional()
    @IsMongoId({ message: 'Unit ID must be a valid MongoDB ObjectId.' })
    unitId?: string;
}
