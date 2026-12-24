import {
    Body,
    Controller,
    Get,
    Header,
    Param,
    Patch,
    Query,
    UploadedFile,
    UseGuards,
    UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MAX_AUDIO_SIZE_BYTES, type UploadedAudioFile } from '../../storage/services/r2-storage.service.js';
import { LetterService } from '../services/letter.service.js';
import { GetLettersQueryDto } from '../dtos/get-letters-query.dto.js';
import { UpdateLetterAudioDto } from '../dtos/update-letter-audio.dto.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import { Public } from '../../auth/decorators/public.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import {
    ApiAdminAuth,
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('Arabic Letters')
@ApiLanguageHeader()
@Controller('letters')
export class LetterController {
    constructor(private readonly letterService: LetterService) { }

    @Public()
    @Get()
    @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    @Header('Vary', 'Accept-Language')
    @ApiOperation({
        summary: 'Get all Arabic letters',
        description: 'Public endpoint returning all 28 Arabic letters ordered 1–28 with Tajweed classification and audio URLs, optionally filtered by `type`.',
    })
    @ApiResponse({
        status: 200,
        description: 'Letters retrieved successfully.',
        schema: {
            example: {
                message: 'Arabic letters retrieved successfully.',
                count: 28,
                letters: [
                    {
                        id: '674123abc456def789012360',
                        letter: 'أ',
                        nameAr: 'ألف',
                        nameEn: 'Alif',
                        order: 1,
                        type: 'TARQEEQ_WA_TAFKHEEM',
                        typeLabel: 'Letters Alternating Between Tarqeeq and Tafkheem',
                        audioUrl: 'https://media.alwadih.org/audio/letters/alif.mp3',
                        audio: {
                            url: 'https://media.alwadih.org/audio/letters/alif.mp3',
                            name: 'alif.mp3',
                            duration: 1.85,
                        },
                    },
                ],
            },
        },
    })
    @ApiValidationErrorResponse(['type must be one of: LATHWI, TAFKHEEM, LATHWI_MUFAKKHAM, TARQEEQ_WA_TAFKHEEM.'])
    async getAllLetters(
        @Query() query: GetLettersQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.letterService.getAllLetters(query, lang);
    }

    @Public()
    @Get(':id')
    @Header('Cache-Control', 'public, max-age=300, stale-while-revalidate=600')
    @Header('Vary', 'Accept-Language')
    @ApiOperation({
        summary: 'Get a single Arabic letter by ID or character',
        description: 'Public endpoint returning a single Arabic letter lookup by MongoDB ObjectId or exact Arabic character (e.g. `أ`).',
    })
    @ApiParam({ name: 'id', description: 'Letter MongoDB ObjectId or Arabic character', example: 'أ' })
    @ApiResponse({
        status: 200,
        description: 'Letter retrieved successfully.',
        schema: {
            example: {
                message: 'Arabic letter retrieved successfully.',
                letter: {
                    id: '674123abc456def789012360',
                    letter: 'أ',
                    nameAr: 'ألف',
                    nameEn: 'Alif',
                    order: 1,
                    type: 'TARQEEQ_WA_TAFKHEEM',
                    typeLabel: 'Letters Alternating Between Tarqeeq and Tafkheem',
                    audioUrl: 'https://media.alwadih.org/audio/letters/alif.mp3',
                    audio: {
                        url: 'https://media.alwadih.org/audio/letters/alif.mp3',
                        name: 'alif.mp3',
                        duration: 1.85,
                    },
                },
            },
        },
    })
    @ApiErrorResponse(404, 'Letter not found.', 'Letter not found.', 'Not Found')
    async getLetterById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.letterService.getLetterById(id, lang);
    }

    @ApiAdminAuth()
    @Roles(UserRole.ADMIN)
    @UseGuards(RolesGuard)
    @Patch(':id/audio')
    @UseInterceptors(
        FileInterceptor('file', {
            limits: { fileSize: MAX_AUDIO_SIZE_BYTES },
        }),
    )
    @ApiConsumes('multipart/form-data', 'application/json')
    @ApiOperation({
        summary: 'Upload or update letter audio clip (Admin)',
        description:
            'Admin-only endpoint to upload a pronunciation audio file (`file` via `multipart/form-data`, uploaded directly to Cloudflare R2 under `audio/letters/`) or set an `audioUrl` via `application/json`. Stores and returns both `audioUrl` and `audio: { url, name, duration }`.',
    })
    @ApiParam({ name: 'id', description: 'Letter MongoDB ObjectId', example: '674123abc456def789012360' })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                    description: 'Audio file to upload to Cloudflare R2 (`mp3`, `wav`, `m4a`, `ogg`, `aac`, `webm`, max 4 MB).',
                },
                audioUrl: {
                    type: 'string',
                    description: 'Optional existing remote audio URL (alternative to uploading `file`).',
                    example: 'https://media.alwadih.org/audio/letters/alif.mp3',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Letter audio updated successfully.',
        schema: {
            example: {
                message: 'Letter audio clip updated successfully.',
                letter: {
                    id: '674123abc456def789012360',
                    letter: 'أ',
                    nameAr: 'ألف',
                    nameEn: 'Alif',
                    order: 1,
                    type: 'TARQEEQ_WA_TAFKHEEM',
                    audioUrl: 'https://media.alwadih.org/audio/letters/1797348052542-uuid.mp3',
                    audio: {
                        url: 'https://media.alwadih.org/audio/letters/1797348052542-uuid.mp3',
                        name: 'alif.mp3',
                        duration: 1.85,
                    },
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Audio URL must be a valid URL format.'])
    @ApiErrorResponse(404, 'Letter not found.', 'Letter not found.', 'Not Found')
    async updateLetterAudio(
        @Param('id') id: string,
        @Body() dto: UpdateLetterAudioDto,
        @UploadedFile() file: UploadedAudioFile | undefined,
        @Language() lang: AppLanguage,
    ) {
        return this.letterService.updateLetterAudio(id, dto, lang, file);
    }
}
