import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional, IsString } from 'class-validator';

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
}