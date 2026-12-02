import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class GoogleAuthDto {
    @ApiPropertyOptional({
        description: 'Google OAuth2 ID token or access token (accepted in `token`, `idToken`, or `credential`).',
        example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...',
    })
    @IsString({ message: 'Token must be a string.' })
    @IsOptional()
    token?: string;

    @ApiPropertyOptional({
        description: 'Alternative field for Google ID token.',
        example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...',
    })
    @IsString({ message: 'idToken must be a string.' })
    @IsOptional()
    idToken?: string;

    @ApiPropertyOptional({
        description: 'Google One Tap credential token.',
        example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6Ij...',
    })
    @IsString({ message: 'Credential must be a string.' })
    @IsOptional()
    credential?: string;
}
