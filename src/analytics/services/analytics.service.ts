import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { UserProgress } from '../../journey/schemas/user-progress.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import {
    AnalyticsExportTab,
    AnalyticsGranularity,
    AnalyticsPeriodPreset,
    LearnerLearningStatus,
} from '../enums/analytics.enum.js';
import { AnalyticsQueryDto, ExportAnalyticsQueryDto } from '../dtos/analytics-query.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';

export const STOPPED_THRESHOLD_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export interface ResolvedDateWindow {
    preset: AnalyticsPeriodPreset;
    from: Date;
    to: Date;
    previousFrom: Date;
    previousTo: Date;
    granularity: AnalyticsGranularity;
}

export interface KpiMetric {
    value: number;
    previousValue: number;
    percentageChange: number;
    direction: 'UP' | 'DOWN' | 'FLAT';
}

@Injectable()
export class AnalyticsService {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<User>,
        @InjectModel(UserProgress.name) private readonly userProgressModel: Model<UserProgress>,
        @InjectModel(Part.name) private readonly partModel: Model<Part>,
    ) {}

    /**
     * Resolves preset or custom From/To dates (inclusive UTC, no artificial max-range cap)
     * plus the immediately preceding comparison window of identical length.
     */
    resolveDateWindow(
        query: AnalyticsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
        now: Date = new Date(),
    ): ResolvedDateWindow {
        const msg = getMessages(lang);
        const preset =
            query.preset ??
            (query.from || query.to ? AnalyticsPeriodPreset.CUSTOM : AnalyticsPeriodPreset.LAST_30_DAYS);

        const todayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
        const todayEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));

        let from: Date;
        let to: Date;

        switch (preset) {
            case AnalyticsPeriodPreset.TODAY:
                from = todayStart;
                to = todayEnd;
                break;
            case AnalyticsPeriodPreset.LAST_7_DAYS:
                from = new Date(todayStart.getTime() - 6 * MS_PER_DAY);
                to = todayEnd;
                break;
            case AnalyticsPeriodPreset.LAST_30_DAYS:
                from = new Date(todayStart.getTime() - 29 * MS_PER_DAY);
                to = todayEnd;
                break;
            case AnalyticsPeriodPreset.THIS_MONTH:
                from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
                to = todayEnd;
                break;
            case AnalyticsPeriodPreset.LAST_90_DAYS:
                from = new Date(todayStart.getTime() - 89 * MS_PER_DAY);
                to = todayEnd;
                break;
            case AnalyticsPeriodPreset.CUSTOM: {
                if (!query.from || !query.to) {
                    throw new BadRequestException(msg.invalidAnalyticsDateRange);
                }
                const fromStr = query.from.trim();
                const toStr = query.to.trim();
                from = /^\d{4}-\d{2}-\d{2}$/.test(fromStr)
                    ? new Date(`${fromStr}T00:00:00.000Z`)
                    : new Date(fromStr);
                to = /^\d{4}-\d{2}-\d{2}$/.test(toStr)
                    ? new Date(`${toStr}T23:59:59.999Z`)
                    : new Date(toStr);

                if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || from.getTime() > to.getTime()) {
                    throw new BadRequestException(msg.invalidAnalyticsDateRange);
                }
                break;
            }
            default:
                from = new Date(todayStart.getTime() - 29 * MS_PER_DAY);
                to = todayEnd;
                break;
        }

        const durationMs = to.getTime() - from.getTime() + 1;
        const previousTo = new Date(from.getTime() - 1);
        const previousFrom = new Date(from.getTime() - durationMs);

        const spanDays = Math.max(1, Math.ceil(durationMs / MS_PER_DAY));
        const granularity =
            query.granularity ??
            (spanDays <= 31
                ? AnalyticsGranularity.DAILY
                : spanDays <= 120
                  ? AnalyticsGranularity.WEEKLY
                  : AnalyticsGranularity.MONTHLY);

        return { preset, from, to, previousFrom, previousTo, granularity };
    }

    /**
     * General Overview tab: 6 KPI cards with previous-period comparison,
     * user-growth trend, learning-status distribution (14-day stopped rule, separate from account status),
     * and dynamic insights with View Details filters.
     */
    async getOverview(
        query: AnalyticsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
        now: Date = new Date(),
    ) {
        const msg = getMessages(lang);
        const window = this.resolveDateWindow(query, lang, now);

        const [learners, progressDocs, parts] = await Promise.all([
            this.userModel
                .find({ role: UserRole.USER })
                .select('_id isActive createdAt')
                .lean()
                .exec(),
            this.userProgressModel
                .find()
                .select('userId currentPartId completedPartIds completedLessonIds completedDayIds dayCompletions lastActiveLocalDate lastCompletedLocalDate updatedAt')
                .lean()
                .exec(),
            this.partModel.find().sort({ order: 1, createdAt: 1 }).select('_id partNameAr partNameEn order').lean().exec(),
        ]);

        const learnerIdSet = new Set(learners.map((u) => u._id.toString()));
        const progressByUserId = new Map<string, any>();
        for (const p of progressDocs) {
            const uid = p.userId.toString();
            if (learnerIdSet.has(uid)) {
                progressByUserId.set(uid, p);
            }
        }

        // 1. Total users & New users (current vs previous period)
        let totalUsersCurrent = 0;
        let totalUsersPrev = 0;
        let newUsersCurrent = 0;
        let newUsersPrev = 0;

        for (const u of learners) {
            const createdMs = new Date((u as any).createdAt ?? 0).getTime();
            if (createdMs <= window.to.getTime()) totalUsersCurrent++;
            if (createdMs <= window.previousTo.getTime()) totalUsersPrev++;
            if (createdMs >= window.from.getTime() && createdMs <= window.to.getTime()) newUsersCurrent++;
            if (createdMs >= window.previousFrom.getTime() && createdMs <= window.previousTo.getTime()) newUsersPrev++;
        }

        // 2. Active users & Completed learning days in [from, to] vs [previousFrom, previousTo]
        const fromDateStr = window.from.toISOString().slice(0, 10);
        const toDateStr = window.to.toISOString().slice(0, 10);
        const prevFromDateStr = window.previousFrom.toISOString().slice(0, 10);
        const prevToDateStr = window.previousTo.toISOString().slice(0, 10);

        const activeUserIdsCurrent = new Set<string>();
        const activeUserIdsPrev = new Set<string>();
        let completedLearningDaysCurrent = 0;
        let completedLearningDaysPrev = 0;
        let totalCompletedLessons = 0;
        let totalCompletedParts = 0;

        for (const [uid, p] of progressByUserId.entries()) {
            totalCompletedLessons += p.completedLessonIds?.length ?? 0;
            totalCompletedParts += p.completedPartIds?.length ?? 0;

            const completions: Array<{ completedAt?: Date | string }> = Array.isArray(p.dayCompletions)
                ? p.dayCompletions
                : [];
            for (const c of completions) {
                const t = new Date(c.completedAt ?? 0).getTime();
                if (t >= window.from.getTime() && t <= window.to.getTime()) {
                    completedLearningDaysCurrent++;
                    activeUserIdsCurrent.add(uid);
                } else if (t >= window.previousFrom.getTime() && t <= window.previousTo.getTime()) {
                    completedLearningDaysPrev++;
                    activeUserIdsPrev.add(uid);
                }
            }

            if (typeof p.lastActiveLocalDate === 'string') {
                if (p.lastActiveLocalDate >= fromDateStr && p.lastActiveLocalDate <= toDateStr) {
                    activeUserIdsCurrent.add(uid);
                } else if (p.lastActiveLocalDate >= prevFromDateStr && p.lastActiveLocalDate <= prevToDateStr) {
                    activeUserIdsPrev.add(uid);
                }
            }
        }

        // 3. Learning-status distribution (strictly separate from account isActive status!)
        const totalPartsCount = parts.length;
        const stoppedCutoffMs = now.getTime() - STOPPED_THRESHOLD_DAYS * MS_PER_DAY;
        const statusCounts: Record<LearnerLearningStatus, number> = {
            [LearnerLearningStatus.NOT_STARTED]: 0,
            [LearnerLearningStatus.ACTIVE_LEARNING]: 0,
            [LearnerLearningStatus.STOPPED]: 0,
            [LearnerLearningStatus.COMPLETED]: 0,
        };

        for (const u of learners) {
            const p = progressByUserId.get(u._id.toString());
            const completedDaysCount = Math.max(
                p?.completedDayIds?.length ?? 0,
                p?.dayCompletions?.length ?? 0,
            );
            const completedPartsCount = p?.completedPartIds?.length ?? 0;

            if (totalPartsCount > 0 && completedPartsCount >= totalPartsCount) {
                statusCounts[LearnerLearningStatus.COMPLETED]++;
            } else if (completedDaysCount === 0) {
                statusCounts[LearnerLearningStatus.NOT_STARTED]++;
            } else {
                const lastCompletedMs = this.resolveLastStudyDayMs(p);
                if (lastCompletedMs !== null && lastCompletedMs <= stoppedCutoffMs) {
                    statusCounts[LearnerLearningStatus.STOPPED]++;
                } else {
                    statusCounts[LearnerLearningStatus.ACTIVE_LEARNING]++;
                }
            }
        }

        const totalLearnersAll = learners.length;
        const learningStatusDistribution = Object.values(LearnerLearningStatus).map((status) => ({
            status,
            count: statusCounts[status],
            percentage:
                totalLearnersAll > 0 ? Math.round((statusCounts[status] / totalLearnersAll) * 100) : 0,
        }));

        // 4. User growth trend series
        const userGrowthTrend = this.buildUserSeries(learners, window);

        // 5. Dynamic insights (with View Details filters)
        const insights = this.buildInsights({
            newUsersMetric: this.buildKpi(newUsersCurrent, newUsersPrev),
            stoppedCount: statusCounts[LearnerLearningStatus.STOPPED],
            notStartedCount: statusCounts[LearnerLearningStatus.NOT_STARTED],
            completedLearningDaysCurrent,
            totalLearnersAll,
            lang,
        });

        return {
            message: msg.analyticsOverviewRetrievedSuccess,
            period: this.formatPeriod(window),
            kpis: {
                totalUsers: this.buildKpi(totalUsersCurrent, totalUsersPrev),
                completedLessons: this.buildKpi(totalCompletedLessons, totalCompletedLessons),
                completedParts: this.buildKpi(totalCompletedParts, totalCompletedParts),
                activeUsers: this.buildKpi(activeUserIdsCurrent.size, activeUserIdsPrev.size),
                newUsers: this.buildKpi(newUsersCurrent, newUsersPrev),
                completedLearningDays: this.buildKpi(
                    completedLearningDaysCurrent,
                    completedLearningDaysPrev,
                ),
            },
            userGrowthTrend,
            learningStatusDistribution,
            stoppedThresholdDays: STOPPED_THRESHOLD_DAYS,
            insights,
        };
    }

    /**
     * Users tab: user-growth series, new-registrations series (monthly/weekly/daily),
     * and active vs deactivated account status breakdown.
     */
    async getUsersAnalytics(
        query: AnalyticsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
        now: Date = new Date(),
    ) {
        const msg = getMessages(lang);
        const window = this.resolveDateWindow(query, lang, now);

        const learners = await this.userModel
            .find({ role: UserRole.USER })
            .select('_id isActive createdAt')
            .lean()
            .exec();

        const series = this.buildUserSeries(learners, window);
        const totalUsers = learners.length;
        const deactivatedCount = learners.filter((u) => u.isActive === false).length;
        const activeCount = Math.max(0, totalUsers - deactivatedCount);

        return {
            message: msg.analyticsUsersRetrievedSuccess,
            period: this.formatPeriod(window),
            userGrowthSeries: series.map((pt) => ({
                bucket: pt.bucket,
                label: pt.label,
                cumulativeUsers: pt.cumulativeUsers,
            })),
            newRegistrationsSeries: series.map((pt) => ({
                bucket: pt.bucket,
                label: pt.label,
                newUsers: pt.newUsers,
            })),
            accountStatus: {
                totalUsers,
                activeCount,
                activePercentage: totalUsers > 0 ? Math.round((activeCount / totalUsers) * 100) : 0,
                deactivatedCount,
                deactivatedPercentage:
                    totalUsers > 0 ? Math.round((deactivatedCount / totalUsers) * 100) : 0,
            },
        };
    }

    /**
     * Exports Overview or Users analytics report as a UTF-8 BOM CSV file.
     */
    async exportAnalyticsCsv(
        query: ExportAnalyticsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
        now: Date = new Date(),
    ): Promise<{ filename: string; csv: string }> {
        const tab = query.tab ?? AnalyticsExportTab.OVERVIEW;
        const isAr = lang === AppLanguage.AR;
        const dateStamp = now.toISOString().slice(0, 10);

        if (tab === AnalyticsExportTab.USERS) {
            const report = await this.getUsersAnalytics(query, lang, now);
            const headers = isAr
                ? ['الفترة', 'التسجيلات الجديدة', 'إجمالي المستخدمين التراكمي']
                : ['Period', 'New Registrations', 'Cumulative Users'];
            const lines = [headers.map((h) => this.escapeCsvCell(h)).join(',')];

            for (let i = 0; i < report.newRegistrationsSeries.length; i++) {
                const reg = report.newRegistrationsSeries[i];
                const growth = report.userGrowthSeries[i];
                lines.push(
                    [reg.label, reg.newUsers, growth?.cumulativeUsers ?? 0]
                        .map((c) => this.escapeCsvCell(c))
                        .join(','),
                );
            }

            lines.push('');
            lines.push(
                [
                    isAr ? 'الحسابات النشطة' : 'Active Accounts',
                    report.accountStatus.activeCount,
                    `${report.accountStatus.activePercentage}%`,
                ]
                    .map((c) => this.escapeCsvCell(c))
                    .join(','),
            );
            lines.push(
                [
                    isAr ? 'الحسابات المعطّلة' : 'Deactivated Accounts',
                    report.accountStatus.deactivatedCount,
                    `${report.accountStatus.deactivatedPercentage}%`,
                ]
                    .map((c) => this.escapeCsvCell(c))
                    .join(','),
            );

            return {
                filename: `analytics-users-${dateStamp}.csv`,
                csv: `\uFEFF${lines.join('\r\n')}`,
            };
        }

        const report = await this.getOverview(query, lang, now);
        const headers = isAr
            ? ['المؤشر', 'القيمة الحالية', 'الفترة السابقة', 'نسبة التغير (%)']
            : ['Metric', 'Current Value', 'Previous Period', 'Change (%)'];
        const lines = [headers.map((h) => this.escapeCsvCell(h)).join(',')];

        const kpiRows: Array<[string, KpiMetric]> = [
            [isAr ? 'إجمالي المستخدمين' : 'Total Users', report.kpis.totalUsers],
            [isAr ? 'الدروس المكتملة' : 'Completed Lessons', report.kpis.completedLessons],
            [isAr ? 'الأجزاء المكتملة' : 'Completed Parts', report.kpis.completedParts],
            [isAr ? 'المستخدمون النشطون' : 'Active Users', report.kpis.activeUsers],
            [isAr ? 'المستخدمون الجدد' : 'New Users', report.kpis.newUsers],
            [isAr ? 'أيام التعلم المكتملة' : 'Completed Learning Days', report.kpis.completedLearningDays],
        ];

        for (const [label, metric] of kpiRows) {
            lines.push(
                [label, metric.value, metric.previousValue, `${metric.percentageChange}%`]
                    .map((c) => this.escapeCsvCell(c))
                    .join(','),
            );
        }

        return {
            filename: `analytics-overview-${dateStamp}.csv`,
            csv: `\uFEFF${lines.join('\r\n')}`,
        };
    }

    private buildKpi(value: number, previousValue: number): KpiMetric {
        let percentageChange = 0;
        if (previousValue > 0) {
            percentageChange = Math.round(((value - previousValue) / previousValue) * 100);
        } else if (value > 0) {
            percentageChange = 100;
        }
        const direction = percentageChange > 0 ? 'UP' : percentageChange < 0 ? 'DOWN' : 'FLAT';
        return { value, previousValue, percentageChange, direction };
    }

    private resolveLastStudyDayMs(progress: any): number | null {
        const completions: Array<{ completedAt?: Date | string }> = Array.isArray(progress?.dayCompletions)
            ? progress.dayCompletions
            : [];
        if (completions.length > 0) {
            let maxMs = 0;
            for (const c of completions) {
                const t = new Date(c.completedAt ?? 0).getTime();
                if (t > maxMs) maxMs = t;
            }
            if (maxMs > 0) return maxMs;
        }
        if (typeof progress?.lastCompletedLocalDate === 'string' && progress.lastCompletedLocalDate) {
            const parsed = new Date(`${progress.lastCompletedLocalDate}T00:00:00.000Z`).getTime();
            if (!Number.isNaN(parsed)) return parsed;
        }
        if (progress?.updatedAt) {
            const parsed = new Date(progress.updatedAt).getTime();
            if (!Number.isNaN(parsed)) return parsed;
        }
        return null;
    }

    private buildUserSeries(learners: any[], window: ResolvedDateWindow) {
        const buckets: Array<{ bucket: string; label: string; startMs: number; endMs: number }> = [];
        let cursor = new Date(window.from.getTime());

        while (cursor.getTime() <= window.to.getTime()) {
            const startMs = cursor.getTime();
            let endMs: number;
            let bucket: string;

            if (window.granularity === AnalyticsGranularity.DAILY) {
                bucket = cursor.toISOString().slice(0, 10);
                endMs = Math.min(window.to.getTime(), startMs + MS_PER_DAY - 1);
                cursor = new Date(startMs + MS_PER_DAY);
            } else if (window.granularity === AnalyticsGranularity.WEEKLY) {
                bucket = cursor.toISOString().slice(0, 10);
                endMs = Math.min(window.to.getTime(), startMs + 7 * MS_PER_DAY - 1);
                cursor = new Date(startMs + 7 * MS_PER_DAY);
            } else {
                const y = cursor.getUTCFullYear();
                const m = cursor.getUTCMonth();
                bucket = `${y}-${String(m + 1).padStart(2, '0')}`;
                const nextMonthStart = new Date(Date.UTC(y, m + 1, 1, 0, 0, 0, 0));
                endMs = Math.min(window.to.getTime(), nextMonthStart.getTime() - 1);
                cursor = nextMonthStart;
            }

            buckets.push({ bucket, label: bucket, startMs, endMs });
        }

        const createdTimestamps = learners.map((u) => new Date((u as any).createdAt ?? 0).getTime());

        return buckets.map((b) => {
            let newUsers = 0;
            let cumulativeUsers = 0;
            for (const ts of createdTimestamps) {
                if (ts <= b.endMs) cumulativeUsers++;
                if (ts >= b.startMs && ts <= b.endMs) newUsers++;
            }
            return {
                bucket: b.bucket,
                label: b.label,
                newUsers,
                cumulativeUsers,
            };
        });
    }

    private buildInsights(params: {
        newUsersMetric: KpiMetric;
        stoppedCount: number;
        notStartedCount: number;
        completedLearningDaysCurrent: number;
        totalLearnersAll: number;
        lang: AppLanguage | 'ar' | 'en';
    }) {
        const isAr = params.lang === AppLanguage.AR;
        const insights: Array<{
            id: string;
            severity: 'INFO' | 'WARNING' | 'POSITIVE';
            title: string;
            description: string;
            actionTarget: string;
        }> = [];

        if (params.stoppedCount > 0) {
            insights.push({
                id: 'stopped_learners',
                severity: 'WARNING',
                title: isAr ? 'متعلمون متوقفون عن الدراسة' : 'Stopped learners need attention',
                description: isAr
                    ? `يوجد ${params.stoppedCount} متعلم توقف عن إكمال أي يوم دراسي منذ أكثر من ${STOPPED_THRESHOLD_DAYS} يوماً.`
                    : `${params.stoppedCount} learners have not completed a study day in ${STOPPED_THRESHOLD_DAYS}+ days.`,
                actionTarget: '/admin/learners',
            });
        }

        if (params.newUsersMetric.value > 0) {
            insights.push({
                id: 'new_registrations',
                severity: params.newUsersMetric.direction === 'DOWN' ? 'WARNING' : 'POSITIVE',
                title: isAr ? 'تسجيلات المتعلمين الجدد' : 'New learner registrations',
                description: isAr
                    ? `سجل ${params.newUsersMetric.value} متعلم جديد خلال الفترة المحددة (${params.newUsersMetric.percentageChange}% مقارنة بالفترة السابقة).`
                    : `${params.newUsersMetric.value} new learners registered in the selected period (${params.newUsersMetric.percentageChange}% vs previous period).`,
                actionTarget: '/admin/analytics/users',
            });
        }

        if (params.notStartedCount > 0) {
            insights.push({
                id: 'not_started_learners',
                severity: 'INFO',
                title: isAr ? 'متعلمون لم يبدؤوا التعلم بعد' : 'Learners not yet started',
                description: isAr
                    ? `يوجد ${params.notStartedCount} متعلم من أصل ${params.totalLearnersAll} لم يكمل يومه الدراسي الأول بعد.`
                    : `${params.notStartedCount} of ${params.totalLearnersAll} learners have not completed their first study day yet.`,
                actionTarget: '/admin/learners',
            });
        }

        return insights;
    }

    private formatPeriod(window: ResolvedDateWindow) {
        return {
            preset: window.preset,
            from: window.from.toISOString().slice(0, 10),
            to: window.to.toISOString().slice(0, 10),
            previousFrom: window.previousFrom.toISOString().slice(0, 10),
            previousTo: window.previousTo.toISOString().slice(0, 10),
            granularity: window.granularity,
        };
    }

    private escapeCsvCell(value: string | number | null | undefined): string {
        let str = value === null || value === undefined ? '' : String(value);
        if (/^[=+\-@\t\r]/.test(str)) {
            str = `'${str}`;
        }
        if (/[",\r\n]/.test(str)) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }
}
