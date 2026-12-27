import { Body, Controller, Get, Patch, Req } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { ProfileService } from "../services/profile.service.js";
import { UpdateProfileDto } from "../dtos/update-profile.dto.js";
import { AppLanguage, Language } from "../../common/i18n/language.decorator.js";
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
                    avatar: null,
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
    @ApiOperation({
        summary: 'Update authenticated user profile',
        description: 'Updates the current user name, email address, and/or saved IANA timezone (applied prospectively).',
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
                    avatar: null,
                    timezone: 'Africa/Cairo',
                    createdAt: '2026-11-01T10:00:00.000Z',
                    updatedAt: '2026-11-27T12:00:00.000Z',
                },
            },
        },
    })
    @ApiErrorResponse(400, 'Email already in use or validation failed.', 'Account already exists with this email.', 'Bad Request')
    @ApiErrorResponse(404, 'User account not found.', 'No account found.', 'Not Found')
    async updateProfile(
        @Body() updateProfileDto: UpdateProfileDto,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.profileService.updateProfile(
            req.user.userId,
            updateProfileDto,
            lang,
        );
    }
}
