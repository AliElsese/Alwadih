import {
    Body,
    Controller,
    Delete,
    Post,
    Query,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
    ApiBody,
    ApiConsumes,
    ApiOperation,
    ApiQuery,
    ApiResponse,
    ApiTags,
} from '@nestjs/swagger';
import { R2StorageService, MAX_AUDIO_SIZE_BYTES, type UploadedAudioFile } from '../services/r2-storage.service.js';
import { AudioFolder } from '../enums/storage-folder.enum.js';
import { DeleteAudioDto } from '../dtos/delete-audio.dto.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import {
    ApiAdminAuth,
    ApiErrorResponse,
    ApiLanguageHeader,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('Admin - Storage')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('storage')
export class StorageController {
    constructor(private readonly r2StorageService: R2StorageService) { }

    @Post('upload-audio')
    @UseInterceptors(
        FileInterceptor('file', {
            limits: { fileSize: MAX_AUDIO_SIZE_BYTES },
        }),
    )
    @ApiConsumes('multipart/form-data')
    @ApiOperation({
        summary: 'Upload an audio file to Cloudflare R2',
        description:
            'Uploads an audio clip (`mp3`, `wav`, `m4a`, `ogg`, `aac`, `webm`, max 4 MB) to Cloudflare R2 and returns the public `audioUrl` ready to be used in letters, steps, or `QURAN-EXAMPLES`.',
    })
    @ApiQuery({
        name: 'folder',
        required: false,
        enum: AudioFolder,
        description: 'Target folder inside the R2 bucket (`letters`, `words`, `quran`, `general`). Defaults to `general`.',
        example: AudioFolder.LETTERS,
    })
    @ApiBody({
        schema: {
            type: 'object',
            required: ['file'],
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Audio file to upload (max 4 MB).',
                },
            },
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Audio file uploaded successfully.',
        schema: {
            example: {
                message: 'Audio file uploaded successfully.',
                key: 'audio/letters/1734270000000-a1b2c3d4.mp3',
                audio: {
                    url: 'https://media.alwadih.org/audio/letters/1734270000000-a1b2c3d4.mp3',
                    name: 'alef.mp3',
                    duration: 2.45,
                },
                audioUrl: 'https://media.alwadih.org/audio/letters/1734270000000-a1b2c3d4.mp3',
                size: 48120,
                mimeType: 'audio/mpeg',
                folder: 'letters',
            },
        },
    })
    @ApiErrorResponse(400, 'Missing file, unsupported audio format, or size > 4 MB.', 'Unsupported audio file format. Allowed formats: mp3, wav, m4a, ogg, aac, webm.', 'Bad Request')
    async uploadAudio(
        @UploadedFile() file: UploadedAudioFile | undefined,
        @Query('folder') folder: AudioFolder = AudioFolder.GENERAL,
        @Language() lang: AppLanguage,
    ) {
        return this.r2StorageService.uploadAudio(file, folder, lang);
    }

    @Delete('audio')
    @ApiOperation({
        summary: 'Delete an audio file from Cloudflare R2',
        description: 'Deletes an uploaded audio object from Cloudflare R2 by its `key` or full `audioUrl`.',
    })
    @ApiResponse({
        status: 200,
        description: 'Audio file deleted successfully.',
        schema: {
            example: {
                message: 'Audio file deleted successfully.',
                key: 'audio/letters/1734270000000-a1b2c3d4.mp3',
            },
        },
    })
    @ApiErrorResponse(400, 'Missing or invalid audio key/URL.', 'A valid audio key or audioUrl is required.', 'Bad Request')
    async deleteAudio(
        @Body() deleteAudioDto: DeleteAudioDto,
        @Language() lang: AppLanguage,
    ) {
        return this.r2StorageService.deleteAudio(deleteAudioDto, lang);
    }
}
