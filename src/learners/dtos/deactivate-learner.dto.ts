import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DeactivateLearnerDto {
    @ApiPropertyOptional({
        description: 'Optional administrative reason recorded in the audit log.',
        example: 'Account suspended at learner request.',
    })
    @IsOptional()
    @IsString()
    @MaxLength(500)
    reason?: string;
}
