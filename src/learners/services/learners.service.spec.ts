import { describe, it, expect, beforeEach, vi } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { LearnersService } from './learners.service.js';
import { AdminAuditAction, LearnerAccountStatus } from '../enums/learner.enum.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';

describe('LearnersService', () => {
    let service: LearnersService;
    let mockUserModel: any;
    let mockUserProgressModel: any;
    let mockPartModel: any;
    let mockUnitModel: any;
    let mockLessonModel: any;
    let mockAuditLogModel: any;
    let mockCache: any;
    let mockRemindersService: any;

    const adminId = new Types.ObjectId();
    const learnerId = new Types.ObjectId();
    const part1Id = new Types.ObjectId();
    const part2Id = new Types.ObjectId();
    const unit1Id = new Types.ObjectId();

    const parts = [
        { _id: part1Id, partNameAr: 'الجزء الأول', partNameEn: 'Part 1', order: 1, color: 'RED' },
        { _id: part2Id, partNameAr: 'الجزء الثاني', partNameEn: 'Part 2', order: 2, color: 'BLUE' },
    ];

    const learnerDoc = {
        _id: learnerId,
        name: 'أحمد علي',
        email: 'ahmed@example.com',
        avatar: null,
        role: UserRole.USER,
        isActive: true,
        tokenVersion: 0,
        createdAt: new Date('2026-12-01T10:00:00Z'),
        updatedAt: new Date('2026-12-20T10:00:00Z'),
    };

    const progressDoc = {
        userId: learnerId,
        currentPartId: part2Id,
        completedPartIds: [part1Id],
        completedUnitIds: [unit1Id],
        completedLessonIds: [new Types.ObjectId(), new Types.ObjectId()],
        completedDayIds: [new Types.ObjectId()],
        totalPoints: 20,
        currentStreak: 3,
        longestStreak: 5,
        lastActiveLocalDate: '2026-12-29',
        updatedAt: new Date('2026-12-29T10:00:00Z'),
    };

    beforeEach(() => {
        mockUserModel = {
            countDocuments: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(10) }),
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    sort: vi.fn().mockReturnValue({
                        skip: vi.fn().mockReturnValue({
                            limit: vi.fn().mockReturnValue({
                                lean: vi.fn().mockReturnValue({
                                    exec: vi.fn().mockResolvedValue([learnerDoc]),
                                }),
                            }),
                        }),
                        limit: vi.fn().mockReturnValue({
                            lean: vi.fn().mockReturnValue({
                                exec: vi.fn().mockResolvedValue([learnerDoc]),
                            }),
                        }),
                    }),
                }),
            }),
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(learnerDoc),
                    }),
                }),
            }),
            findOne: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(null),
                    }),
                }),
            }),
            findByIdAndUpdate: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(learnerDoc),
            }),
        };

        mockUserProgressModel = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([progressDoc]),
                    }),
                }),
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue([progressDoc]),
                }),
            }),
            findOne: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue(progressDoc),
                }),
            }),
            findOneAndUpdate: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(progressDoc),
            }),
        };

        mockPartModel = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(parts),
                    }),
                }),
            }),
            findById: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue(parts[1]),
                    }),
                }),
            }),
        };

        mockUnitModel = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([{ _id: unit1Id, partId: part1Id }]),
                    }),
                }),
            }),
            findOne: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    select: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue({ _id: unit1Id }),
                        }),
                    }),
                }),
            }),
        };

        mockLessonModel = {
            countDocuments: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(4) }),
        };

        mockAuditLogModel = {
            create: vi.fn().mockResolvedValue({}),
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    limit: vi.fn().mockReturnValue({
                        populate: vi.fn().mockReturnValue({
                            lean: vi.fn().mockReturnValue({
                                exec: vi.fn().mockResolvedValue([]),
                            }),
                        }),
                    }),
                }),
            }),
        };

        mockCache = {
            invalidateTokenVersion: vi.fn(),
        };

        mockRemindersService = {
            deactivateAllUserDevices: vi.fn().mockResolvedValue(undefined),
        };

        service = new LearnersService(
            mockUserModel,
            mockUserProgressModel,
            mockPartModel,
            mockUnitModel,
            mockLessonModel,
            mockAuditLogModel,
            mockCache,
            mockRemindersService,
        );
    });

    it('should return live summary with byPart percentages and monthly trend', async () => {
        mockUserModel.countDocuments
            .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(10) }) // total
            .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(2) }) // deactivated
            .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(6) }) // currentMonth
            .mockReturnValueOnce({ exec: vi.fn().mockResolvedValue(4) }); // previousMonth

        const res = await service.getSummary(AppLanguage.AR);

        expect(res.summary.totalLearners).toBe(10);
        expect(res.summary.activeLearners).toBe(8);
        expect(res.summary.deactivatedLearners).toBe(2);
        expect(res.summary.monthlyTrend.percentageChange).toBe(50);
        expect(res.summary.monthlyTrend.direction).toBe('UP');
        expect(res.summary.byPart).toHaveLength(2);
    });

    it('should return paginated learners with progress percentage and currentPart', async () => {
        const res = await service.getLearners({ search: 'أحمد', page: 1, limit: 10 }, AppLanguage.AR);

        expect(res.data).toHaveLength(1);
        expect(res.data[0].id).toBe(learnerId.toString());
        expect(res.data[0].currentPart?.partNameAr).toBe('الجزء الثاني');
        expect(res.data[0].progress.percentage).toBe(50); // 2 of 4 lessons
        expect(res.pagination.page).toBe(1);
    });

    it('should deactivate a learner without deleting progress, invalidate tokens/devices, and write audit log', async () => {
        const res = await service.deactivateLearner(
            learnerId.toString(),
            { reason: 'Requested by learner' },
            adminId.toString(),
            AppLanguage.AR,
        );

        expect(mockUserModel.findByIdAndUpdate).toHaveBeenCalledWith(
            learnerId,
            expect.objectContaining({
                $set: expect.objectContaining({ isActive: false, deactivatedBy: adminId }),
                $inc: { tokenVersion: 1 },
            }),
        );
        expect(mockCache.invalidateTokenVersion).toHaveBeenCalledWith(learnerId.toString());
        expect(mockRemindersService.deactivateAllUserDevices).toHaveBeenCalledWith(learnerId.toString());
        expect(mockAuditLogModel.create).toHaveBeenCalledWith(
            expect.objectContaining({
                targetUserId: learnerId,
                adminId,
                action: AdminAuditAction.DEACTIVATE,
                reason: 'Requested by learner',
            }),
        );
        expect(res.learner.certificatesCount).toBe(1);
    });

    it('should reject deactivating an already deactivated learner', async () => {
        mockUserModel.findById.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue({ ...learnerDoc, isActive: false }),
                }),
            }),
        });

        await expect(
            service.deactivateLearner(learnerId.toString(), {}, adminId.toString(), AppLanguage.AR),
        ).rejects.toThrow(BadRequestException);
    });

    it('should export UTF-8 BOM CSV with Arabic headers and neutralize CSV formula injection', async () => {
        mockUserModel.find.mockReturnValue({
            select: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    limit: vi.fn().mockReturnValue({
                        lean: vi.fn().mockReturnValue({
                            exec: vi.fn().mockResolvedValue([{ ...learnerDoc, name: '=SUM(A1:A2)' }]),
                        }),
                    }),
                }),
            }),
        });

        const { filename, csv } = await service.exportLearnersCsv(
            { status: LearnerAccountStatus.ACTIVE },
            AppLanguage.AR,
        );

        expect(filename).toMatch(/^learners-report-\d{4}-\d{2}-\d{2}\.csv$/);
        expect(csv.startsWith('\uFEFF')).toBe(true);
        expect(csv).toContain('المعرّف,الاسم,البريد الإلكتروني');
        expect(csv).toContain("'=SUM(A1:A2)");
    });
});
