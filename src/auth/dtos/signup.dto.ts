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
        description: 'Password (min 10 chars, must include at least one letter, one number, and one special character).',
        example: 'StrongPass123!',
        minLength: 10,
    })
    @IsString({ message: 'Password is required.' })
    @IsNotEmpty({ message: 'Password is required.' })
    @MinLength(10, { message: 'Password must be at least 10 characters long.' })
    @Matches(/^(?=.*[a-zA-Z])(?=.*\d)(?=.*[\W_])/, {
        message: 'Password must contain at least one letter, one number, and one special character.',
    })
    password: string;
}
