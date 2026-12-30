import { Body, Controller, Get, Patch, Req, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBody, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { memoryStorage } from "multer";
import { ProfileService } from "../services/profile.service.js";
import { UpdateProfileDto } from "../dtos/update-profile.dto.js";
import { AppLanguage, Language } from "../../common/i18n/language.decorator.js";
import { MAX_IMAGE_SIZE_BYTES, type UploadedAudioFile } from "../../storage/services/r2-storage.service.js";
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiProtectedAuth,
} from "../../common/swagger/swagger.decorators.js";

@ApiTags('Profile')
@ApiLanguageHeader()
@ApiProtectedAuth()
@Controller('profile')
export class ProfileController {
    constructor(private readonly profileService: ProfileService) { }

    @Get()
    @ApiOperation({
        summary: 'Get authenticated user profile',
        description: 'Retrieves the authenticated user profile details (id, name, email, avatar, timestamps).',
    })
    @ApiResponse({
        status: 200,
        description: 'Profile retrieved successfully.',
        schema: {
            example: {
                message: 'Profile retrieved successfully.',
                profile: {
                    id: '674123abc456def789012345',
                    name: 'Ahmed Ali',
                    email: 'user@example.com',
                    avatar: 'https://media.alwadih.org/avatars/674123abc456def789012345/1798597000000-uuid.jpg',
                    timezone: 'Africa/Cairo',
                    createdAt: '2026-11-01T10:00:00.000Z',
                    updatedAt: '2026-11-01T10:00:00.000Z',
                },
            },
        },
    })
    @ApiErrorResponse(404, 'User account not found.', 'No account found.', 'Not Found')
    async getProfile(@Req() req: any, @Language() lang: AppLanguage) {
        return this.profileService.getProfile(req.user.userId, lang);
    }

    @Patch()
    @UseInterceptors(
        FileInterceptor('avatar', {
            storage: memoryStorage(),
            limits: { fileSize: MAX_IMAGE_SIZE_BYTES },
        }),
    )
    @ApiConsumes('application/json', 'multipart/form-data')
    @ApiOperation({
        summary: 'Update authenticated user profile (and optionally upload/replace profile photo)',
        description:
            'Updates the authenticated user name, email address, saved IANA timezone, and/or uploads or replaces their profile photo (`avatar` file field via `multipart/form-data`, JPEG/PNG/WEBP/HEIC/HEIF up to 4 MB). Stored on Cloudflare R2 and strictly scoped to the authenticated learner.',
    })
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                name: { type: 'string', example: 'Ahmed Mohamed' },
                email: { type: 'string', example: 'ahmed.new@example.com' },
                timezone: { type: 'string', example: 'Africa/Cairo' },
                avatar: {
                    type: 'string',
                    format: 'binary',
                    description: 'Optional profile photo image file (jpg, jpeg, png, webp, heic, heif — max 4 MB).',
                },
            },
        },
    })
    @ApiResponse({
        status: 200,
        description: 'Profile updated successfully.',
        schema: {
            example: {
                message: 'Profile updated successfully.',
                profile: {
                    id: '674123abc456def789012345',
                    name: 'Ahmed Mohamed',
                    email: 'ahmed.new@example.com',
                    avatar: 'https://media.alwadih.org/avatars/674123abc456def789012345/1798597000000-uuid.jpg',
                    timezone: 'Africa/Cairo',
                    createdAt: '2026-11-01T10:00:00.000Z',
                    updatedAt: '2026-11-27T12:00:00.000Z',
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Email already in use, unsupported image format, or validation failed.', 'Unsupported image file type. Allowed types: jpg, jpeg, png, webp, heic, heif.', 'Bad Request')
    @ApiErrorResponse(404, 'User account not found.', 'No account found.', 'Not Found')
    async updateProfile(
        @Body() updateProfileDto: UpdateProfileDto,
        @UploadedFile() avatarFile: UploadedAudioFile | undefined,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.profileService.updateProfile(
            req.user.userId,
            updateProfileDto,
            lang,
            avatarFile,
        );
    }
}
