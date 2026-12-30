import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiProduces, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { AnalyticsService } from '../services/analytics.service.js';
import { AnalyticsQueryDto, ExportAnalyticsQueryDto } from '../dtos/analytics-query.dto.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import {
    ApiAdminAuth,
    ApiLanguageHeader,
    ApiValidationErrorResponse,
} from '../../common/swagger/swagger.decorators.js';

@ApiTags('Admin - Analytics')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('admin/analytics')
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) {}

    @Get('overview')
    @ApiOperation({
        summary: 'Get General Overview analytics (KPIs, growth trend, learning status, insights)',
        description:
            'Returns live General Overview analytics for the selected date preset or custom inclusive range (`from`/`to`), including previous-period comparisons, user-growth trend, learning-status distribution (using the 14-day stopped rule, strictly separate from account status), and dynamic insights.',
    })
    @ApiResponse({ status: 200, description: 'Analytics overview retrieved successfully.' })
    @ApiValidationErrorResponse(['Custom date range requires valid from and to dates where from is on or before to.'])
    async getOverview(
        @Query() query: AnalyticsQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.analyticsService.getOverview(query, lang);
    }

    @Get('users')
    @ApiOperation({
        summary: 'Get Users tab analytics (growth series, registrations series, account status)',
        description:
            'Returns live Users tab charts supporting `DAILY`, `WEEKLY`, and `MONTHLY` granularity plus active vs deactivated account status counts and percentages.',
    })
    @ApiResponse({ status: 200, description: 'Users analytics retrieved successfully.' })
    @ApiValidationErrorResponse(['granularity must be one of: DAILY, WEEKLY, MONTHLY.'])
    async getUsersAnalytics(
        @Query() query: AnalyticsQueryDto,
        @Language() lang: AppLanguage,
    ) {
        return this.analyticsService.getUsersAnalytics(query, lang);
    }

    @Get('export')
    @ApiProduces('text/csv')
    @ApiOperation({
        summary: 'Export Overview or Users analytics report as CSV (UTF-8 BOM)',
        description:
            'Downloads a UTF-8 BOM CSV report for the selected date period and tab (`OVERVIEW` or `USERS`), compatible with Microsoft Excel Arabic RTL.',
    })
    @ApiResponse({ status: 200, description: 'UTF-8 BOM CSV report download.' })
    async exportReport(
        @Query() query: ExportAnalyticsQueryDto,
        @Res() res: Response,
        @Language() lang: AppLanguage,
    ) {
        const { filename, csv } = await this.analyticsService.exportAnalyticsCsv(query, lang);
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.send(csv);
    }
}
