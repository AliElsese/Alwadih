import { Body, Controller, Post, Req } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { SupportService } from "../services/support.service.js";
import { CreateSupportRequestDto } from "../dtos/create-support-request.dto.js";
import { AppLanguage, Language } from "../../common/i18n/language.decorator.js";
import {
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiProtectedAuth,
    ApiValidationErrorResponse,
} from "../../common/swagger/swagger.decorators.js";

@ApiTags('Support')
@ApiLanguageHeader()
@ApiProtectedAuth()
@Controller('support')
export class SupportController {
    constructor(private readonly supportService: SupportService) { }

    @Post('create')
    @ApiOperation({
        summary: 'Submit a support request',
        description: 'Creates a support ticket (suggestion, technical issue, or note) for the authenticated user, with optional idempotencyKey support.',
    })
    @ApiResponse({
        status: 201,
        description: 'Support request submitted (or existing idempotent request returned).',
        schema: {
            example: {
                message: 'Your support request has been submitted successfully.',
                reference: '674123abc456def789012345',
                data: {
                    id: '674123abc456def789012345',
                    userId: '674000abc456def789012340',
                    category: 'suggestion',
                    message: 'Audio playback stops when switching between lessons on Android.',
                    status: 'open',
                    createdAt: '2026-11-27T12:00:00.000Z',
                },
            },
        },
    })
    @ApiValidationErrorResponse(['Category must be one of: suggestion, technical_issue, note.'])
    @ApiErrorResponse(409, 'Duplicate concurrent idempotent request detected.', 'Duplicate request detected.', 'Conflict')
    @ApiErrorResponse(500, 'Internal error while persisting support request.', 'Failed to save support request.', 'Internal Server Error')
    async createSupportRequest(
        @Body() createSupportRequestDto: CreateSupportRequestDto,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.supportService.createSupportRequest(
            createSupportRequestDto,
            req.user.userId,
            lang,
        );
    }
}