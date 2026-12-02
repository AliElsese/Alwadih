import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsUrl } from 'class-validator';

export class UpdateLetterAudioDto {
    @ApiProperty({
        description: 'Public audio clip URL for pronouncing the Arabic letter.',
        example: 'https://cdn.alwadih.com/audio/letters/alif.mp3',
    })
    @IsString({ message: 'Audio URL must be a valid string.' })
    @IsNotEmpty({ message: 'Audio URL is required.' })
    @IsUrl({}, { message: 'Audio URL must be a valid URL format.' })
    audioUrl: string;
}
