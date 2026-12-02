import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class GetStepsQueryDto {
    @ApiPropertyOptional({ description: 'Optional Phase MongoDB ObjectId to filter steps.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Phase ID must be a valid MongoDB ObjectId.' })
    phaseId?: string;
}
