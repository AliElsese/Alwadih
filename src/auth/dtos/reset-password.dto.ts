import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsOptional, IsString, Matches, MinLength } from "class-validator";

export class ResetPasswordDto {
    @ApiProperty({
        description: 'Registered account email address.',
        example: 'user@example.com',
    })
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email: string;

    @ApiProperty({
        description: 'New password (min 8 chars, at least one uppercase Latin letter A-Z, and at least one special character from %$#@!).',
        example: 'Alwadih@',
        minLength: 8,
    })
    @IsString({ message: 'New password is required.' })
    @IsNotEmpty({ message: 'New password cannot be empty.' })
    @MinLength(8, { message: 'Password must be at least 8 characters long.' })
    @Matches(/^(?=.*[A-Z])(?=.*[%$#@!])/, {
        message: 'Password must contain at least one uppercase letter (A-Z) and one special character (%$#@!).',
    })
    newPassword: string;

    @ApiPropertyOptional({
        description: 'Optional temporary reset token returned by `verify-reset-otp`.',
        example: '9f8e7d6c5b4a3210...',
    })
    @IsString({ message: 'Reset token must be a string.' })
    @IsOptional()
    resetToken?: string;
}
