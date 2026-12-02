import { ApiProperty } from "@nestjs/swagger";
import { IsEmail } from "class-validator";

export class ResendOtpDto {
    @ApiProperty({
        description: 'Account email address to resend OTP to.',
        example: 'user@example.com',
    })
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email: string;
}
