import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { LetterType } from '../enums/letter.enum.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class GetLettersQueryDto extends PaginationQueryDto {
    @ApiPropertyOptional({ description: 'Optional Tajweed category filter.', enum: LetterType, example: LetterType.TAFKHEEM })
    @IsOptional()
    @IsEnum(LetterType, {
        message: `type must be one of: ${Object.values(LetterType).join(', ')}.`,
    })
    type?: LetterType;
}
