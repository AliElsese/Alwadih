import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString, IsTimeZone } from 'class-validator';

export class UpdateProfileDto {
    @ApiPropertyOptional({ description: 'Updated full name.', example: 'Ahmed Mohamed' })
    @IsOptional()
    @IsString({ message: 'Name must be a valid string.' })
    @IsNotEmpty({ message: 'Name cannot be empty.' })
    name?: string;

    @ApiPropertyOptional({ description: 'Updated unique email address.', example: 'ahmed.new@example.com' })
    @IsOptional()
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email?: string;

    @ApiPropertyOptional({
        description: 'Learner saved IANA timezone (used across devices; changes apply prospectively).',
        example: 'Africa/Cairo',
    })
    @IsOptional()
    @IsString({ message: 'Timezone must be a valid string.' })
    @IsTimeZone({ message: 'Timezone must be a valid IANA timezone.' })
    timezone?: string;
}