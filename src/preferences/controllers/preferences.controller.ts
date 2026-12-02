import { Body, Controller, Get, Patch, Req } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { PreferencesService } from "../services/preferences.service.js";
import { UpdatePreferencesDto } from "../dtos/update-preferences.dto.js";
import { AppLanguage, Language } from "../../common/i18n/language.decorator.js";
import {
    ApiLanguageHeader,
    ApiProtectedAuth,
    ApiValidationErrorResponse,
} from "../../common/swagger/swagger.decorators.js";

@ApiTags('Preferences')
@ApiLanguageHeader()
@ApiProtectedAuth()
@Controller('preferences')
export class PreferencesController {
    constructor(private readonly preferenceService: PreferencesService) { }

    @Get()
    @ApiOperation({
        summary: 'Get user app preferences',
        description: 'Retrieves the authenticated user app preferences (auto-creating defaults if none exist yet).',
    })
    @ApiResponse({
        status: 200,
        description: 'Preferences retrieved successfully.',
        schema: {
            example: {
                message: 'Preferences retrieved successfully.',
                preferences: {
                    id: '674123abc456def789012345',
                    userId: '674000abc456def789012340',
                    fontSize: 'medium',
                    appearance: 'system',
                    language: 'ar',
                    sound: true,
                    haptics: true,
                    createdAt: '2026-11-01T10:00:00.000Z',
                    updatedAt: '2026-11-01T10:00:00.000Z',
                },
            },
        },
    })
    async getPreferences(
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.preferenceService.getPreferences(req.user.userId, lang);
    }

    @Patch()
    @ApiOperation({
        summary: 'Update user app preferences',
        description: 'Partially updates fontSize, appearance, language, sound, or haptics settings for the current user.',
    })
    @ApiResponse({
        status: 200,
        description: 'Preferences updated successfully.',
        schema: {
            example: {
                message: 'Preferences updated successfully.',
                preferences: {
                    id: '674123abc456def789012345',
                    userId: '674000abc456def789012340',
                    fontSize: 'large',
                    appearance: 'dark',
                    language: 'ar',
                    sound: true,
                    haptics: false,
                    createdAt: '2026-11-01T10:00:00.000Z',
                    updatedAt: '2026-11-27T12:00:00.000Z',
                },
            },
        },
    })
    @ApiValidationErrorResponse(['fontSize must be one of: small, medium, large, extra large'])
    async updatePreferences(
        @Body() updatePreferencesDto: UpdatePreferencesDto,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.preferenceService.updatePreferences(
            req.user.userId,
            updatePreferencesDto,
            lang,
        );
    }
}
