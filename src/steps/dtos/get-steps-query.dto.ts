import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsMongoId, IsOptional } from 'class-validator';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export class GetStepsQueryDto extends PaginationQueryDto {
    @ApiPropertyOptional({ description: 'Optional Day MongoDB ObjectId to filter steps.', example: '674123abc456def789012348' })
    @IsOptional()
    @IsMongoId({ message: 'Day ID must be a valid MongoDB ObjectId.' })
    dayId?: string;

    @ApiPropertyOptional({ description: 'Optional PhaseType to filter steps.', enum: PhaseType, example: PhaseType.LEARNING })
    @IsOptional()
    @IsEnum(PhaseType, { message: 'Phase type must be LEARNING, EXAMPLES, or TRAINING.' })
    phaseType?: PhaseType;
}
