import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsBooleanString, IsOptional } from 'class-validator';

export class GetJourneyQueryDto {
    @ApiPropertyOptional({
        description: 'When `"true"`, returns only available parts in the journey.',
        example: 'false',
        enum: ['true', 'false'],
    })
    @IsOptional()
    @IsBooleanString()
    onlyAvailable?: string;
}
