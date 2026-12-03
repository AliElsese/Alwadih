import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { StatisticsService } from '../services/statistics.service.js';
import { AppLanguage, Language } from '../../common/i18n/language.decorator.js';
import { Roles } from '../../auth/decorators/roles.decorator.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { RolesGuard } from '../../auth/guards/roles.guard.js';
import { ApiAdminAuth, ApiLanguageHeader } from '../../common/swagger/swagger.decorators.js';

@ApiTags('Admin Statistics')
@ApiLanguageHeader()
@ApiAdminAuth()
@Roles(UserRole.ADMIN)
@UseGuards(RolesGuard)
@Controller('statistics')
export class StatisticsController {
    constructor(private readonly statisticsService: StatisticsService) { }

    @Get('parts')
    @ApiOperation({
        summary: 'Get curriculum parts statistics',
        description: 'Admin-only endpoint returning curriculum breakdown per part (`unitsCount`, `lessonsCount`, `stepsCount`, `layoutTypesCount`) and overall totals.',
    })
    @ApiResponse({
        status: 200,
        description: 'Statistics retrieved successfully.',
        schema: {
            example: {
                message: 'Parts statistics retrieved successfully.',
                summary: {
                    totalParts: 2,
                    totalUnits: 6,
                    totalLessons: 24,
                    totalSteps: 120,
                    layoutTypesCount: 5,
                },
                parts: [
                    {
                        partId: '674123abc456def789012345',
                        partNameAr: 'الجزء الأول',
                        partNameEn: 'Part 1',
                        partName: 'Part 1',
                        order: 1,
                        unitsCount: 3,
                        lessonsCount: 12,
                        stepsCount: 60,
                        layoutTypesCount: 4,
                    },
                ],
            },
        },
    })
    async getPartsStatistics(@Language() lang: AppLanguage) {
        return this.statisticsService.getPartsStatistics(lang);
    }
}
