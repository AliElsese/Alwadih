import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { AnalyticsService } from './analytics.service.js';
import {
    AnalyticsExportTab,
    AnalyticsGranularity,
    AnalyticsPeriodPreset,
    LearnerLearningStatus,
} from '../enums/analytics.enum.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('AnalyticsService', () => {
    let service: AnalyticsService;
    let mockUserModel: any;
    let mockUserProgressModel: any;
    let mockPartModel: any;

    const u1 = new Types.ObjectId(); // Active learner (studied 2 days ago)
    const u2 = new Types.ObjectId(); // Stopped learner (studied 20 days ago, account still ACTIVE!)
    const u3 = new Types.ObjectId(); // Not started (deactivated account)
    const part1Id = new Types.ObjectId();
    const part2Id = new Types.ObjectId();

    const now = new Date('2026-12-30T12:00:00.000Z');

    const learners = [
        { _id: u1, isActive: true, createdAt: new Date('2026-12-20T10:00:00.000Z') },
        { _id: u2, isActive: true, createdAt: new Date('2026-11-10T10:00:00.000Z') },
        { _id: u3, isActive: false, createdAt: new Date('2026-12-25T10:00:00.000Z') },
    ];

    const progressDocs = [
        {
            userId: u1,
            completedPartIds: [part1Id],
            completedLessonIds: [new Types.ObjectId(), new Types.ObjectId()],
            completedDayIds: [new Types.ObjectId()],
            dayCompletions: [{ completedAt: new Date('2026-12-28T10:00:00.000Z') }],
            lastActiveLocalDate: '2026-12-28',
        },
        {
            userId: u2,
            completedPartIds: [],
            completedLessonIds: [new Types.ObjectId()],
            completedDayIds: [new Types.ObjectId()],
            dayCompletions: [{ completedAt: new Date('2026-12-05T10:00:00.000Z') }], // 25 days ago -> STOPPED
            lastActiveLocalDate: '2026-12-05',
        },
    ];

    const parts = [
        { _id: part1Id, partNameAr: 'الجزء الأول', partNameEn: 'Part 1', order: 1 },
        { _id: part2Id, partNameAr: 'الجزء الثاني', partNameEn: 'Part 2', order: 2 },
    ];

    beforeEach(() => {
        mockUserModel = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(learners),
                    }),
                }),
            }),
        };
        mockUserProgressModel = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(progressDocs),
                    }),
                }),
            }),
        };
        mockPartModel = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    select: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue(parts),
                        }),
                    }),
                }),
            }),
        };

        service = new AnalyticsService(mockUserModel, mockUserProgressModel, mockPartModel);
    });

    it('should allow open custom date ranges without a max-days limit and reject from > to', () => {
        const wide = service.resolveDateWindow(
            { preset: AnalyticsPeriodPreset.CUSTOM, from: '2024-01-01', to: '2026-12-30' },
            AppLanguage.AR,
            now,
        );
        expect(wide.from.toISOString().slice(0, 10)).toBe('2024-01-01');
        expect(wide.to.toISOString().slice(0, 10)).toBe('2026-12-30');
        expect(wide.granularity).toBe(AnalyticsGranularity.MONTHLY);

        expect(() =>
            service.resolveDateWindow(
                { preset: AnalyticsPeriodPreset.CUSTOM, from: '2026-12-30', to: '2026-12-01' },
                AppLanguage.AR,
                now,
            ),
        ).toThrow(BadRequestException);
    });

    it('should compute Overview KPIs and separate 14-day STOPPED learning status from account status', async () => {
        const res = await service.getOverview(
            { preset: AnalyticsPeriodPreset.LAST_30_DAYS },
            AppLanguage.AR,
            now,
        );

        expect(res.kpis.totalUsers.value).toBe(3);
        expect(res.kpis.newUsers.value).toBe(2); // u1 + u3 registered in Dec
        expect(res.kpis.completedLearningDays.value).toBe(2);
        expect(res.kpis.completedLessons.value).toBe(3);
        expect(res.kpis.completedParts.value).toBe(1);

        const byStatus = Object.fromEntries(
            res.learningStatusDistribution.map((s) => [s.status, s.count]),
        );
        expect(byStatus[LearnerLearningStatus.ACTIVE_LEARNING]).toBe(1); // u1
        expect(byStatus[LearnerLearningStatus.STOPPED]).toBe(1); // u2 (25 days ago, still active account!)
        expect(byStatus[LearnerLearningStatus.NOT_STARTED]).toBe(1); // u3
        expect(byStatus[LearnerLearningStatus.COMPLETED]).toBe(0);
    });

    it('should compute Users tab series by granularity and active/deactivated account status', async () => {
        const res = await service.getUsersAnalytics(
            {
                preset: AnalyticsPeriodPreset.CUSTOM,
                from: '2026-11-01',
                to: '2026-12-30',
                granularity: AnalyticsGranularity.MONTHLY,
            },
            AppLanguage.AR,
            now,
        );

        expect(res.userGrowthSeries).toHaveLength(2); // 2026-11, 2026-12
        expect(res.newRegistrationsSeries[0].newUsers).toBe(1);
        expect(res.newRegistrationsSeries[1].newUsers).toBe(2);
        expect(res.accountStatus.activeCount).toBe(2); // u1 + u2 (even though u2 is STOPPED in learning!)
        expect(res.accountStatus.deactivatedCount).toBe(1); // u3
    });

    it('should export UTF-8 BOM CSV for OVERVIEW and USERS tabs', async () => {
        const overviewCsv = await service.exportAnalyticsCsv(
            { preset: AnalyticsPeriodPreset.LAST_7_DAYS, tab: AnalyticsExportTab.OVERVIEW },
            AppLanguage.AR,
            now,
        );
        expect(overviewCsv.filename).toBe('analytics-overview-2026-12-30.csv');
        expect(overviewCsv.csv.startsWith('\uFEFF')).toBe(true);
        expect(overviewCsv.csv).toContain('إجمالي المستخدمين');

        const usersCsv = await service.exportAnalyticsCsv(
            { preset: AnalyticsPeriodPreset.LAST_7_DAYS, tab: AnalyticsExportTab.USERS },
            AppLanguage.AR,
            now,
        );
        expect(usersCsv.filename).toBe('analytics-users-2026-12-30.csv');
        expect(usersCsv.csv).toContain('الحسابات النشطة');
    });
});
