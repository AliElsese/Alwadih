import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class GetDaysQueryDto extends PaginationQueryDto {
    @ApiPropertyOptional({
        description: 'Optional Part MongoDB ObjectId to filter days belonging to that part.',
        example: '674123abc456def789012346',
    })
    @IsOptional()
    @IsMongoId({ message: 'Part ID must be a valid MongoDB ObjectId.' })
    partId?: string;

    @ApiPropertyOptional({
        description: 'Optional Lesson MongoDB ObjectId to filter days.',
        example: '674123abc456def789012345',
    })
    @IsOptional()
    @IsMongoId({ message: 'Lesson ID must be a valid MongoDB ObjectId.' })
    lessonId?: string;
}
