import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsOptional } from 'class-validator';

export class GetPhasesQueryDto {
    @ApiPropertyOptional({ description: 'Optional Day MongoDB ObjectId to filter phases.', example: '674123abc456def789012345' })
    @IsOptional()
    @IsMongoId({ message: 'Day ID must be a valid MongoDB ObjectId.' })
    dayId?: string;
}
