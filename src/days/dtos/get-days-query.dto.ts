import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsMongoId, IsOptional } from 'class-validator';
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

    @ApiPropertyOptional({
        description: 'Optional filter by publication status (`true`/`1` or `false`/`0`).',
        example: true,
        type: Boolean,
    })
    @IsOptional()
    @Transform(({ value }) => {
        if (value === true || value === 'true' || value === 1 || value === '1') return true;
        if (value === false || value === 'false' || value === 0 || value === '0') return false;
        return value;
    })
    @IsBoolean({ message: 'isPublished must be a boolean value.' })
    isPublished?: boolean;
}
