import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { PhaseType } from '../enums/phase-type.enum.js';

export class GetDayContentQueryDto {
    @ApiPropertyOptional({
        description: 'Optional phase filter to return steps for a single phase only.',
        enum: PhaseType,
        example: PhaseType.LEARNING,
    })
    @IsOptional()
    @IsEnum(PhaseType, { message: 'phaseType must be one of: LEARNING, EXAMPLES, TRAINING.' })
    phaseType?: PhaseType;
}
