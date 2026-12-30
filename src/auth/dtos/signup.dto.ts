import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString, Matches, MinLength } from "class-validator";

export class SignupDto {
    @ApiProperty({
        description: 'Full name of the user.',
        example: 'Ahmed Ali',
    })
    @IsString({ message: 'Name must be a valid string.' })
    @IsNotEmpty({ message: 'Name is required.' })
    name: string;

    @ApiProperty({
        description: 'Valid email address used for login and OTP verification.',
        example: 'user@example.com',
    })
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email: string;

    @ApiProperty({
        description: 'Password (min 8 chars, at least one uppercase Latin letter A-Z, and at least one special character from %$#@!).',
        example: 'Alwadih!',
        minLength: 8,
    })
    @IsString({ message: 'Password is required.' })
    @IsNotEmpty({ message: 'Password is required.' })
    @MinLength(8, { message: 'Password must be at least 8 characters long.' })
    @Matches(/^(?=.*[A-Z])(?=.*[%$#@!])/, {
        message: 'Password must contain at least one uppercase letter (A-Z) and one special character (%$#@!).',
    })
    password: string;
}
