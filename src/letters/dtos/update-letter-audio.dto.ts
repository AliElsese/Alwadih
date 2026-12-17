import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateLetterAudioDto {
    @ApiPropertyOptional({
        description: 'Public audio clip URL for pronouncing the Arabic letter (optional when uploading an audio `file` via multipart/form-data).',
        example: 'https://media.alwadih.org/audio/letters/alif.mp3',
    })
    @IsOptional()
    @IsString({ message: 'Audio URL must be a valid string.' })
    @IsUrl({}, { message: 'Audio URL must be a valid URL format.' })
    audioUrl?: string;
}
