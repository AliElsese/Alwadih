import {
    Body,
    Controller,
    Get,
    Param,
    Patch,
    Query,
    Req,
    Res,
    UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiParam, ApiProduces, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { LearnersService } from '../services/learners.service.js';
import { GetLearnersQueryDto } from '../dtos/get-learners-query.dto.js';
import { UpdateLearnerDto } from '../dtos/update-learner.dto.js';
import { DeactivateLearnerDto } from '../dtos/deactivate-learner.dto.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import {
    ApiAdminAuth,
    ApiErrorResponse,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('Admin - Learners')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('admin/learners')
export class LearnersController {
    constructor(private readonly learnersService: LearnersService) {}

    @Get('summary')
    @ApiOperation({
        summary: 'Get live learner summary cards and monthly trend',
        description:
            'Returns live total learners count, active/deactivated counts, monthly new-learner growth trend, and counts/percentages grouped by curriculum Part.',
    })
    @ApiResponse({
        status: 200,
        description: 'Learners summary retrieved successfully.',
        schema: {
            example: {
                message: 'تم استرجاع ملخص المتعلمين بنجاح.',
                summary: {
                    totalLearners: 120,
                    activeLearners: 112,
                    deactivatedLearners: 8,
                    monthlyTrend: {
                        currentMonthNewLearners: 24,
                        previousMonthNewLearners: 20,
                        percentageChange: 20,
                        direction: 'UP',
                    },
                    byPart: [
                        {
                            partId: '674123abc456def789012345',
                            order: 1,
                            partNameAr: 'الجزء الأول',
                            partNameEn: 'Part 1',
                            color: 'RED',
                            count: 50,
                            percentage: 42,
                        },
                    ],
                },
            },
        },
    })
    async getSummary(@Language() lang: AppLanguage) {
        return this.learnersService.getSummary(lang);
    }

    @Get('export')
    @ApiProduces('text/csv')
    @ApiOperation({
        summary: 'Export filtered learners report as CSV (UTF-8 BOM)',
        description:
            'Exports up to 5,000 learners matching the active search and filter criteria as a UTF-8 BOM CSV file compatible with Microsoft Excel (Arabic RTL).',
    })
    @ApiResponse({ status: 200, description: 'UTF-8 BOM CSV file download.' })
    async exportLearners(
        @Query() query: GetLearnersQueryDto,
        @Res() res: Response,
        @Language() lang: AppLanguage,
    ) {
        const { filename, csv } = await this.learnersService.exportLearnersCsv(query, lang);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(csv);
    }

    @Get()
    @ApiOperation({
        summary: 'List learners with search, filters, and pagination',
        description:
            'Returns paginated learner accounts supporting combinable search (name/email) and filters (current Part, account status, registration date range).',
    })
    @ApiResponse({ status: 200, description: 'Learners retrieved successfully.' })
    @ApiValidationErrorResponse(['status must be ACTIVE or DEACTIVATED.'])
    async getLearners(
        @Query() query: GetLearnersQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.learnersService.getLearners(query, lang);
    }

    @Get(':id')
    @ApiOperation({
        summary: 'Get learner details, progress, certificates, and audit history',
        description:
            'Returns the learner profile summary, current Part, completed lessons, progress metrics, certificate rows (reusing curriculum completion eligibility), and recent admin audit logs.',
    })
    @ApiParam({ name: 'id', description: 'Learner MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({ status: 200, description: 'Learner details retrieved successfully.' })
    @ApiErrorResponse(400, 'Invalid learner ID.', 'Invalid learner ID.', 'Bad Request')
    @ApiErrorResponse(404, 'Learner not found.', 'Learner account not found.', 'Not Found')
    async getLearnerById(
        @Param('id') id: string,
        @Language() lang: AppLanguage,
    ) {
        return this.learnersService.getLearnerById(id, lang);
    }

    @Get(':id/export')
    @ApiProduces('text/csv')
    @ApiOperation({
        summary: 'Export single learner report as CSV (UTF-8 BOM)',
        description: 'Downloads a UTF-8 BOM CSV report row for the specified learner.',
    })
    @ApiParam({ name: 'id', description: 'Learner MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({ status: 200, description: 'UTF-8 BOM CSV file download.' })
    @ApiErrorResponse(404, 'Learner not found.', 'Learner account not found.', 'Not Found')
    async exportSingleLearner(
        @Param('id') id: string,
        @Res() res: Response,
        @Language() lang: AppLanguage,
    ) {
        const { filename, csv } = await this.learnersService.exportSingleLearnerCsv(id, lang);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(csv);
    }

    @Patch(':id')
    @ApiOperation({
        summary: 'Update allowed learner profile fields',
        description:
            'Updates allowed learner fields (`name`, `email`, `currentPartId`, `status`). Learner ID, registration date, and last activity remain read-only. Changes are audited under the acting administrator.',
    })
    @ApiParam({ name: 'id', description: 'Learner MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({ status: 200, description: 'Learner profile updated successfully.' })
    @ApiValidationErrorResponse(['Please provide a valid email address.'])
    @ApiErrorResponse(404, 'Learner not found.', 'Learner account not found.', 'Not Found')
    async updateLearner(
        @Param('id') id: string,
        @Body() dto: UpdateLearnerDto,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.learnersService.updateLearner(id, dto, req.user.userId, lang);
    }

    @Patch(':id/deactivate')
    @ApiOperation({
        summary: 'Deactivate a learner account (retains progress & certificates)',
        description:
            'Disables sign-in and immediately invalidates active sessions and push devices while preserving all learning progress and certificates. Audited under the acting administrator. Not account deletion.',
    })
    @ApiParam({ name: 'id', description: 'Learner MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({ status: 200, description: 'Learner account deactivated successfully.' })
    @ApiErrorResponse(400, 'Learner is already deactivated.', 'Learner account is already deactivated.', 'Bad Request')
    @ApiErrorResponse(404, 'Learner not found.', 'Learner account not found.', 'Not Found')
    async deactivateLearner(
        @Param('id') id: string,
        @Body() dto: DeactivateLearnerDto,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.learnersService.deactivateLearner(id, dto, req.user.userId, lang);
    }

    @Patch(':id/reactivate')
    @ApiOperation({
        summary: 'Reactivate a deactivated learner account',
        description: 'Restores sign-in access for a previously deactivated learner account. Audited under the acting administrator.',
    })
    @ApiParam({ name: 'id', description: 'Learner MongoDB ObjectId', example: '674123abc456def789012345' })
    @ApiResponse({ status: 200, description: 'Learner account reactivated successfully.' })
    @ApiErrorResponse(400, 'Learner is already active.', 'Learner account is already active.', 'Bad Request')
    @ApiErrorResponse(404, 'Learner not found.', 'Learner account not found.', 'Not Found')
    async reactivateLearner(
        @Param('id') id: string,
        @Req() req: any,
        @Language() lang: AppLanguage,
    ) {
        return this.learnersService.reactivateLearner(id, req.user.userId, lang);
    }
}
