import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, Length } from "class-validator";

export class VerifyResetOtpDto {
    @ApiProperty({
        description: 'Registered account email address.',
        example: 'user@example.com',
    })
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email: string;

    @ApiProperty({
        description: '4-digit password reset OTP code.',
        example: '1111',
        minLength: 4,
        maxLength: 4,
    })
    @IsString({ message: 'Verification code must be a string.' })
    @IsNotEmpty({ message: 'Verification code is required.' })
    @Length(4, 4, { message: 'Verification code must be exactly 4 digits.' })
    otp: string;
}
