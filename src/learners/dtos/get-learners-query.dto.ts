import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
    IsDateString,
    IsEnum,
    IsInt,
    IsMongoId,
    IsOptional,
    IsString,
    Max,
    Min,
} from 'class-validator';
import { LearnerAccountStatus } from '../enums/learner.enum.js';

export class GetLearnersQueryDto {
    @ApiPropertyOptional({
        description: 'Search learners by name or email (case-insensitive).',
        example: 'أحمد',
    })
    @IsOptional()
    @IsString()
    search?: string;

    @ApiPropertyOptional({
        description: 'Filter learners by their current curriculum Part ID.',
        example: '674123abc456def789012345',
    })
    @IsOptional()
    @IsMongoId({ message: 'Invalid part ID.' })
    partId?: string;

    @ApiPropertyOptional({
        enum: LearnerAccountStatus,
        description: 'Filter learners by account status (`ACTIVE` or `DEACTIVATED`).',
        example: LearnerAccountStatus.ACTIVE,
    })
    @IsOptional()
    @IsEnum(LearnerAccountStatus, { message: 'status must be ACTIVE or DEACTIVATED.' })
    status?: LearnerAccountStatus;

    @ApiPropertyOptional({
        description: 'Filter learners registered on or after this ISO date (YYYY-MM-DD).',
        example: '2026-01-01',
    })
    @IsOptional()
    @IsDateString({}, { message: 'registeredFrom must be a valid ISO date string.' })
    registeredFrom?: string;

    @ApiPropertyOptional({
        description: 'Filter learners registered on or before this ISO date (YYYY-MM-DD).',
        example: '2026-12-31',
    })
    @IsOptional()
    @IsDateString({}, { message: 'registeredTo must be a valid ISO date string.' })
    registeredTo?: string;

    @ApiPropertyOptional({ description: 'Page number (1-indexed).', example: 1, default: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number;

    @ApiPropertyOptional({ description: 'Items per page (max 100).', example: 10, default: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number;
}
