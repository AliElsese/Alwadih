import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class LoginDto {
    @ApiProperty({
        description: 'Registered account email address.',
        example: 'user@example.com',
    })
    @IsEmail({}, { message: 'Please provide a valid email address.' })
    email: string;

    @ApiProperty({
        description: 'Account password.',
        example: 'StrongPass123!',
    })
    @IsString({ message: 'Password is required.' })
    @IsNotEmpty({ message: 'Password cannot be empty.' })
    password: string;
}
