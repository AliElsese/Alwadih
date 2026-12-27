import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsTimeZone } from 'class-validator';

export class CompleteDayDto {
    @ApiPropertyOptional({
        description:
            'Optional device IANA timezone used only to initialize the learner account timezone if none is saved yet.',
        example: 'Africa/Cairo',
    })
    @IsOptional()
    @IsString()
    @IsTimeZone({ message: 'Timezone must be a valid IANA timezone.' })
    timezone?: string;
}
