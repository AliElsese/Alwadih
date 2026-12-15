import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class DeleteAudioDto {
    @ApiPropertyOptional({
        description: 'R2 object key to delete (e.g. `audio/letters/173427...-abc.mp3`). Either `key` or `audioUrl` must be provided.',
        example: 'audio/letters/1734270000000-a1b2c3d4.mp3',
    })
    @IsOptional()
    @IsString()
    key?: string;

    @ApiPropertyOptional({
        description: 'Full public audio URL on R2 (e.g. `https://media.alwadih.org/audio/letters/...`). Either `key` or `audioUrl` must be provided.',
        example: 'https://media.alwadih.org/audio/letters/1734270000000-a1b2c3d4.mp3',
    })
    @IsOptional()
    @IsString()
    audioUrl?: string;
}
