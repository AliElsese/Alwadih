import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional } from 'class-validator';
import {
    AnalyticsExportTab,
    AnalyticsGranularity,
    AnalyticsPeriodPreset,
} from '../enums/analytics.enum.js';

export class AnalyticsQueryDto {
    @ApiPropertyOptional({
        enum: AnalyticsPeriodPreset,
        default: AnalyticsPeriodPreset.LAST_30_DAYS,
        description:
            'Date preset (`TODAY`, `LAST_7_DAYS`, `LAST_30_DAYS`, `THIS_MONTH`, `LAST_90_DAYS`, or `CUSTOM`).',
        example: AnalyticsPeriodPreset.LAST_30_DAYS,
    })
    @IsOptional()
    @IsEnum(AnalyticsPeriodPreset, {
        message: 'preset must be one of: TODAY, LAST_7_DAYS, LAST_30_DAYS, THIS_MONTH, LAST_90_DAYS, CUSTOM.',
    })
    preset?: AnalyticsPeriodPreset;

    @ApiPropertyOptional({
        description: 'Start date (YYYY-MM-DD, inclusive UTC) — required when `preset=CUSTOM`.',
        example: '2026-12-01',
    })
    @IsOptional()
    @IsDateString({}, { message: 'from must be a valid ISO date string.' })
    from?: string;

    @ApiPropertyOptional({
        description: 'End date (YYYY-MM-DD, inclusive UTC) — required when `preset=CUSTOM`.',
        example: '2026-12-30',
    })
    @IsOptional()
    @IsDateString({}, { message: 'to must be a valid ISO date string.' })
    to?: string;

    @ApiPropertyOptional({
        enum: AnalyticsGranularity,
        description: 'Chart time granularity (`DAILY`, `WEEKLY`, `MONTHLY`). Auto-selected by period length if omitted.',
        example: AnalyticsGranularity.DAILY,
    })
    @IsOptional()
    @IsEnum(AnalyticsGranularity, {
        message: 'granularity must be one of: DAILY, WEEKLY, MONTHLY.',
    })
    granularity?: AnalyticsGranularity;
}

export class ExportAnalyticsQueryDto extends AnalyticsQueryDto {
    @ApiPropertyOptional({
        enum: AnalyticsExportTab,
        default: AnalyticsExportTab.OVERVIEW,
        description: 'Which evidenced report tab to export (`OVERVIEW` or `USERS`).',
        example: AnalyticsExportTab.OVERVIEW,
    })
    @IsOptional()
    @IsEnum(AnalyticsExportTab, {
        message: 'tab must be OVERVIEW or USERS.',
    })
    tab?: AnalyticsExportTab;
}
