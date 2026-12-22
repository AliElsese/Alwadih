import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
    @ApiPropertyOptional({
        description: 'Optional 1-based page number. Omit both `page` and `limit` to return all items.',
        example: 1,
        minimum: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'page must be an integer.' })
    @Min(1, { message: 'page must be at least 1.' })
    page?: number;

    @ApiPropertyOptional({
        description: 'Optional number of items per page (1–100, defaults to 10 when `page` is provided).',
        example: 10,
        minimum: 1,
        maximum: 100,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt({ message: 'limit must be an integer.' })
    @Min(1, { message: 'limit must be at least 1.' })
    @Max(100, { message: 'limit must not exceed 100.' })
    limit?: number;
}
