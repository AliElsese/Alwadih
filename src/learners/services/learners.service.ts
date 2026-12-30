import {
    BadRequestException,
    Injectable,
    NotFoundException,
    Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { User } from '../../auth/schemas/user.schema.js';
import { UserRole } from '../../auth/enums/auth.enum.js';
import { UserProgress } from '../../journey/schemas/user-progress.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { AdminAuditLog } from '../schemas/admin-audit-log.schema.js';
import { AdminAuditAction, LearnerAccountStatus } from '../enums/learner.enum.js';
import { GetLearnersQueryDto } from '../dtos/get-learners-query.dto.js';
import { UpdateLearnerDto } from '../dtos/update-learner.dto.js';
import { DeactivateLearnerDto } from '../dtos/deactivate-learner.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import { AppCacheService } from '../../common/cache/app-cache.service.js';
import { RemindersService } from '../../reminders/services/reminders.service.js';

export const MAX_EXPORT_ROWS = 5000;

@Injectable()
export class LearnersService {
    constructor(
        @InjectModel(User.name) private readonly userModel: Model<User>,
        @InjectModel(UserProgress.name) private readonly userProgressModel: Model<UserProgress>,
        @InjectModel(Part.name) private readonly partModel: Model<Part>,
        @InjectModel(Unit.name) private readonly unitModel: Model<Unit>,
        @InjectModel(Lesson.name) private readonly lessonModel: Model<Lesson>,
        @InjectModel(AdminAuditLog.name) private readonly auditLogModel: Model<AdminAuditLog>,
        @Optional() private readonly cache?: AppCacheService,
        @Optional() private readonly remindersService?: RemindersService,
    ) {}

    /**
     * Live summary cards for the Admin Learners Dashboard:
     * total learners, active/deactivated counts, monthly registration trend, and counts/percentages by Part.
     */
    async getSummary(lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR) {
        const msg = getMessages(lang);
        const now = new Date();
        const startOfCurrentMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
        const startOfPreviousMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));

        const [
            totalLearners,
            deactivatedLearners,
            currentMonthNewLearners,
            previousMonthNewLearners,
            parts,
            progressRows,
        ] = await Promise.all([
            this.userModel.countDocuments({ role: UserRole.USER }).exec(),
            this.userModel.countDocuments({ role: UserRole.USER, isActive: false }).exec(),
            this.userModel
                .countDocuments({ role: UserRole.USER, createdAt: { $gte: startOfCurrentMonth } })
                .exec(),
            this.userModel
                .countDocuments({
                    role: UserRole.USER,
                    createdAt: { $gte: startOfPreviousMonth, $lt: startOfCurrentMonth },
                })
                .exec(),
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.userProgressModel.find().select('userId currentPartId').lean().exec(),
        ]);

        const activeLearners = Math.max(0, totalLearners - deactivatedLearners);

        // Monthly trend percentage
        let percentageChange = 0;
        if (previousMonthNewLearners > 0) {
            percentageChange = Math.round(
                ((currentMonthNewLearners - previousMonthNewLearners) / previousMonthNewLearners) * 100,
            );
        } else if (currentMonthNewLearners > 0) {
            percentageChange = 100;
        }
        const direction =
            percentageChange > 0 ? 'UP' : percentageChange < 0 ? 'DOWN' : 'FLAT';

        // Count learners per part from UserProgress.currentPartId (learners without progress count in Part 1 if it exists)
        const countByPartId = new Map<string, number>();
        let usersWithAssignedPart = 0;
        for (const row of progressRows) {
            if (row.currentPartId) {
                const pId = row.currentPartId.toString();
                countByPartId.set(pId, (countByPartId.get(pId) ?? 0) + 1);
                usersWithAssignedPart++;
            }
        }
        const unassignedLearners = Math.max(0, totalLearners - usersWithAssignedPart);
        if (unassignedLearners > 0 && parts.length > 0) {
            const firstPartId = parts[0]._id.toString();
            countByPartId.set(firstPartId, (countByPartId.get(firstPartId) ?? 0) + unassignedLearners);
        }

        const byPart = parts.map((part, idx) => {
            const partId = part._id.toString();
            const count = countByPartId.get(partId) ?? 0;
            const percentage = totalLearners > 0 ? Math.round((count / totalLearners) * 100) : 0;
            return {
                partId,
                order: part.order ?? idx + 1,
                partNameAr: part.partNameAr,
                partNameEn: part.partNameEn,
                color: part.color ?? null,
                count,
                percentage,
            };
        });

        return {
            message: msg.learnersSummaryRetrievedSuccess,
            summary: {
                totalLearners,
                activeLearners,
                deactivatedLearners,
                monthlyTrend: {
                    currentMonthNewLearners,
                    previousMonthNewLearners,
                    percentageChange,
                    direction,
                },
                byPart,
            },
        };
    }

    /**
     * Paginated, searchable, and filterable learners table.
     */
    async getLearners(
        query: GetLearnersQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ) {
        const msg = getMessages(lang);
        const page = query.page ?? 1;
        const limit = query.limit ?? 10;
        const skip = (page - 1) * limit;

        const [parts, totalPublishedLessons] = await Promise.all([
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.lessonModel.countDocuments({ isPublished: { $ne: false } }).exec(),
        ]);

        const filter = await this.buildLearnerFilter(query, parts);
        if (filter === null) {
            return {
                message: msg.learnersRetrievedSuccess,
                data: [],
                pagination: {
                    total: 0,
                    page,
                    limit,
                    totalPages: 0,
                    hasNextPage: false,
                    hasPrevPage: page > 1,
                },
            };
        }

        const [users, total] = await Promise.all([
            this.userModel
                .find(filter)
                .select('name email avatar isActive createdAt updatedAt deactivatedAt')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean()
                .exec(),
            this.userModel.countDocuments(filter).exec(),
        ]);

        const formatted = await this.hydrateLearnerRows(users, parts, totalPublishedLessons);
        const totalPages = Math.ceil(total / limit);

        return {
            message: msg.learnersRetrievedSuccess,
            data: formatted,
            pagination: {
                total,
                page,
                limit,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
        };
    }

    /**
     * Detailed view of a single learner, including progress, certificate rows, and admin audit history.
     */
    async getLearnerById(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ) {
        const msg = getMessages(lang);
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidLearnerId);
        }

        const user = await this.userModel
            .findById(id)
            .select('name email avatar role isActive createdAt updatedAt deactivatedAt deactivatedBy reactivatedAt reactivatedBy')
            .lean()
            .exec();

        if (!user || user.role !== UserRole.USER) {
            throw new NotFoundException(msg.learnerNotFound);
        }

        const [progress, parts, units, totalPublishedLessons, auditLogs] = await Promise.all([
            this.userProgressModel.findOne({ userId: user._id }).lean().exec(),
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.unitModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.lessonModel.countDocuments({ isPublished: { $ne: false } }).exec(),
            this.auditLogModel
                .find({ targetUserId: user._id })
                .sort({ createdAt: -1 })
                .limit(20)
                .populate('adminId', 'name email')
                .lean()
                .exec(),
        ]);

        const partById = new Map(parts.map((p) => [p._id.toString(), p]));
        const currentPartDoc =
            (progress?.currentPartId ? partById.get(progress.currentPartId.toString()) : undefined) ??
            parts[0] ??
            null;

        const completedPartSet = new Set((progress?.completedPartIds ?? []).map((pid) => pid.toString()));
        const completedUnitSet = new Set((progress?.completedUnitIds ?? []).map((uid) => uid.toString()));
        const completedLessonsCount = progress?.completedLessonIds?.length ?? 0;
        const completedDaysCount = progress?.completedDayIds?.length ?? 0;
        const progressPercentage =
            totalPublishedLessons > 0
                ? Math.min(100, Math.round((completedLessonsCount / totalPublishedLessons) * 100))
                : 0;

        const certificates = parts.map((part, idx) => {
            const partIdStr = part._id.toString();
            const partUnits = units.filter((u) => u.partId.toString() === partIdStr);
            const allUnitsCompleted =
                partUnits.length > 0 && partUnits.every((u) => completedUnitSet.has(u._id.toString()));
            const eligible = completedPartSet.has(partIdStr) || allUnitsCompleted;

            return {
                partId: partIdStr,
                order: part.order ?? idx + 1,
                partNameAr: part.partNameAr,
                partNameEn: part.partNameEn,
                status: eligible ? ('ISSUED' as const) : ('IN_PROGRESS' as const),
                eligible,
                issuedAt: eligible ? ((progress as any)?.updatedAt ?? null) : null,
                downloadable: false,
                downloadUrl: null,
            };
        });

        const certificatesCount = certificates.filter((c) => c.eligible).length;
        const lastActivityAt = this.resolveLastActivity(user, progress);

        return {
            message: msg.learnerRetrievedSuccess,
            learner: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                avatar: user.avatar ?? null,
                status: user.isActive === false ? LearnerAccountStatus.DEACTIVATED : LearnerAccountStatus.ACTIVE,
                isActive: user.isActive !== false,
                registeredAt: (user as any).createdAt ?? null,
                lastActivityAt,
                deactivatedAt: user.deactivatedAt ?? null,
                reactivatedAt: user.reactivatedAt ?? null,
                currentPart: currentPartDoc
                    ? {
                          id: currentPartDoc._id.toString(),
                          partNameAr: currentPartDoc.partNameAr,
                          partNameEn: currentPartDoc.partNameEn,
                          order: currentPartDoc.order ?? 1,
                          color: currentPartDoc.color ?? null,
                      }
                    : null,
                progress: {
                    completedLessonsCount,
                    totalPublishedLessons,
                    completedDaysCount,
                    totalPoints: progress?.totalPoints ?? 0,
                    currentStreak: progress?.currentStreak ?? 0,
                    longestStreak: progress?.longestStreak ?? 0,
                    percentage: progressPercentage,
                },
                certificatesCount,
                certificates,
                auditLogs: auditLogs.map((log: any) => ({
                    id: log._id.toString(),
                    action: log.action,
                    reason: log.reason ?? null,
                    changes: log.changes ?? null,
                    admin: log.adminId
                        ? {
                              id: log.adminId._id?.toString() ?? String(log.adminId),
                              name: log.adminId.name ?? null,
                              email: log.adminId.email ?? null,
                          }
                        : null,
                    createdAt: log.createdAt ?? null,
                })),
            },
        };
    }

    /**
     * Updates allowed learner fields (name, email, currentPartId, status).
     * ID, registration date, and lastActivityAt remain read-only. Audited under the acting admin.
     */
    async updateLearner(
        id: string,
        dto: UpdateLearnerDto,
        adminId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ) {
        const msg = getMessages(lang);
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidLearnerId);
        }

        const existing = await this.userModel
            .findById(id)
            .select('name email role isActive tokenVersion')
            .lean()
            .exec();

        if (!existing) {
            throw new NotFoundException(msg.learnerNotFound);
        }
        if (existing.role !== UserRole.USER) {
            throw new BadRequestException(msg.learnerCannotModifyAdmin);
        }

        const updateFields: Record<string, unknown> = {};
        const changes: Record<string, { from: unknown; to: unknown }> = {};

        if (dto.name !== undefined && dto.name.trim() !== existing.name) {
            const trimmedName = dto.name.trim();
            updateFields.name = trimmedName;
            changes.name = { from: existing.name, to: trimmedName };
        }

        if (dto.email !== undefined) {
            const normalizedEmail = dto.email.toLowerCase().trim();
            if (normalizedEmail !== existing.email) {
                const duplicate = await this.userModel
                    .findOne({ email: normalizedEmail, _id: { $ne: existing._id } })
                    .select('_id')
                    .lean()
                    .exec();
                if (duplicate) {
                    throw new BadRequestException(msg.accountAlreadyExists);
                }
                updateFields.email = normalizedEmail;
                changes.email = { from: existing.email, to: normalizedEmail };
            }
        }

        if (dto.currentPartId !== undefined) {
            const targetPart = await this.partModel.findById(dto.currentPartId).select('_id').lean().exec();
            if (!targetPart) {
                throw new NotFoundException(msg.partNotFound);
            }
            const firstUnit = await this.unitModel
                .findOne({ partId: targetPart._id, isPublished: { $ne: false } })
                .sort({ order: 1, createdAt: 1 })
                .select('_id')
                .lean()
                .exec();

            await this.userProgressModel
                .findOneAndUpdate(
                    { userId: existing._id },
                    {
                        $set: {
                            currentPartId: targetPart._id,
                            ...(firstUnit ? { currentUnitId: firstUnit._id } : {}),
                        },
                        $setOnInsert: {
                            userId: existing._id,
                            completedPartIds: [],
                            completedUnitIds: [],
                            completedLessonIds: [],
                            completedDayIds: [],
                            completedStepIds: [],
                        },
                    },
                    { upsert: true },
                )
                .exec();
            changes.currentPartId = { from: null, to: dto.currentPartId };
        }

        const wasActive = existing.isActive !== false;
        let statusChangedTo: LearnerAccountStatus | null = null;
        if (dto.status !== undefined) {
            const wantsActive = dto.status === LearnerAccountStatus.ACTIVE;
            if (wantsActive !== wasActive) {
                statusChangedTo = dto.status;
                const now = new Date();
                const adminObjId = new Types.ObjectId(adminId);
                updateFields.isActive = wantsActive;
                if (!wantsActive) {
                    updateFields.deactivatedAt = now;
                    updateFields.deactivatedBy = adminObjId;
                } else {
                    updateFields.reactivatedAt = now;
                    updateFields.reactivatedBy = adminObjId;
                }
                changes.status = {
                    from: wasActive ? LearnerAccountStatus.ACTIVE : LearnerAccountStatus.DEACTIVATED,
                    to: dto.status,
                };
            }
        }

        if (Object.keys(updateFields).length > 0) {
            const updateOp: Record<string, unknown> = { $set: updateFields };
            if (statusChangedTo === LearnerAccountStatus.DEACTIVATED) {
                updateOp.$inc = { tokenVersion: 1 };
            }
            await this.userModel.findByIdAndUpdate(existing._id, updateOp).exec();
        }

        if (statusChangedTo !== null) {
            this.cache?.invalidateTokenVersion(id);
            if (statusChangedTo === LearnerAccountStatus.DEACTIVATED && this.remindersService) {
                await this.remindersService.deactivateAllUserDevices(id);
            }
        }

        if (Object.keys(changes).length > 0) {
            await this.auditLogModel.create({
                targetUserId: existing._id,
                adminId: new Types.ObjectId(adminId),
                action:
                    statusChangedTo === LearnerAccountStatus.DEACTIVATED
                        ? AdminAuditAction.DEACTIVATE
                        : statusChangedTo === LearnerAccountStatus.ACTIVE
                          ? AdminAuditAction.REACTIVATE
                          : AdminAuditAction.UPDATE_PROFILE,
                changes,
            });
        }

        const detail = await this.getLearnerById(id, lang);
        return {
            message: msg.learnerUpdatedSuccess,
            learner: detail.learner,
        };
    }

    /**
     * Deactivates a learner account without deleting learning progress or certificates.
     * Immediately invalidates active tokens and deactivates push devices; logged under acting admin.
     */
    async deactivateLearner(
        id: string,
        dto: DeactivateLearnerDto,
        adminId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ) {
        const msg = getMessages(lang);
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidLearnerId);
        }

        const existing = await this.userModel
            .findById(id)
            .select('role isActive')
            .lean()
            .exec();

        if (!existing) {
            throw new NotFoundException(msg.learnerNotFound);
        }
        if (existing.role !== UserRole.USER) {
            throw new BadRequestException(msg.learnerCannotModifyAdmin);
        }
        if (existing.isActive === false) {
            throw new BadRequestException(msg.learnerAlreadyDeactivated);
        }

        const now = new Date();
        const adminObjId = new Types.ObjectId(adminId);

        await this.userModel
            .findByIdAndUpdate(existing._id, {
                $set: {
                    isActive: false,
                    deactivatedAt: now,
                    deactivatedBy: adminObjId,
                },
                $inc: { tokenVersion: 1 },
            })
            .exec();

        this.cache?.invalidateTokenVersion(id);
        if (this.remindersService) {
            await this.remindersService.deactivateAllUserDevices(id);
        }

        await this.auditLogModel.create({
            targetUserId: existing._id,
            adminId: adminObjId,
            action: AdminAuditAction.DEACTIVATE,
            reason: dto.reason?.trim() || null,
            changes: {
                status: { from: LearnerAccountStatus.ACTIVE, to: LearnerAccountStatus.DEACTIVATED },
            },
        });

        const detail = await this.getLearnerById(id, lang);
        return {
            message: msg.learnerDeactivatedSuccess,
            learner: detail.learner,
        };
    }

    /**
     * Reactivates a previously deactivated learner account; logged under acting admin.
     */
    async reactivateLearner(
        id: string,
        adminId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ) {
        const msg = getMessages(lang);
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidLearnerId);
        }

        const existing = await this.userModel
            .findById(id)
            .select('role isActive')
            .lean()
            .exec();

        if (!existing) {
            throw new NotFoundException(msg.learnerNotFound);
        }
        if (existing.role !== UserRole.USER) {
            throw new BadRequestException(msg.learnerCannotModifyAdmin);
        }
        if (existing.isActive !== false) {
            throw new BadRequestException(msg.learnerAlreadyActive);
        }

        const now = new Date();
        const adminObjId = new Types.ObjectId(adminId);

        await this.userModel
            .findByIdAndUpdate(existing._id, {
                $set: {
                    isActive: true,
                    reactivatedAt: now,
                    reactivatedBy: adminObjId,
                },
            })
            .exec();

        this.cache?.invalidateTokenVersion(id);

        await this.auditLogModel.create({
            targetUserId: existing._id,
            adminId: adminObjId,
            action: AdminAuditAction.REACTIVATE,
            changes: {
                status: { from: LearnerAccountStatus.DEACTIVATED, to: LearnerAccountStatus.ACTIVE },
            },
        });

        const detail = await this.getLearnerById(id, lang);
        return {
            message: msg.learnerReactivatedSuccess,
            learner: detail.learner,
        };
    }

    /**
     * Exports filtered learners list as a UTF-8 BOM CSV file (Excel-friendly for Arabic).
     * Capped at MAX_EXPORT_ROWS (5,000 rows).
     */
    async exportLearnersCsv(
        query: GetLearnersQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ): Promise<{ filename: string; csv: string }> {
        const [parts, totalPublishedLessons] = await Promise.all([
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.lessonModel.countDocuments({ isPublished: { $ne: false } }).exec(),
        ]);

        const filter = await this.buildLearnerFilter(query, parts);
        const users =
            filter === null
                ? []
                : await this.userModel
                      .find(filter)
                      .select('name email avatar isActive createdAt updatedAt deactivatedAt')
                      .sort({ createdAt: -1 })
                      .limit(MAX_EXPORT_ROWS)
                      .lean()
                      .exec();

        const rows = await this.hydrateLearnerRows(users, parts, totalPublishedLessons);
        const csv = this.formatRowsAsCsv(rows, lang);
        const dateStamp = new Date().toISOString().slice(0, 10);
        return {
            filename: `learners-report-${dateStamp}.csv`,
            csv,
        };
    }

    /**
     * Exports a single learner report as a UTF-8 BOM CSV file.
     */
    async exportSingleLearnerCsv(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.AR,
    ): Promise<{ filename: string; csv: string }> {
        const detail = await this.getLearnerById(id, lang);
        const l = detail.learner;
        const csv = this.formatRowsAsCsv([l], lang);
        return {
            filename: `learner-${l.id}.csv`,
            csv,
        };
    }

    private async buildLearnerFilter(
        query: GetLearnersQueryDto,
        parts: any[],
    ): Promise<Record<string, unknown> | null> {
        const filter: Record<string, unknown> = { role: UserRole.USER };

        if (query.status === LearnerAccountStatus.ACTIVE) {
            filter.isActive = { $ne: false };
        } else if (query.status === LearnerAccountStatus.DEACTIVATED) {
            filter.isActive = false;
        }

        if (query.search && query.search.trim() !== '') {
            const escaped = query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(escaped, 'i');
            filter.$or = [{ name: regex }, { email: regex }];
        }

        if (query.registeredFrom || query.registeredTo) {
            const dateFilter: Record<string, Date> = {};
            if (query.registeredFrom) {
                dateFilter.$gte = new Date(query.registeredFrom);
            }
            if (query.registeredTo) {
                const toStr = query.registeredTo.trim();
                dateFilter.$lte =
                    /^\d{4}-\d{2}-\d{2}$/.test(toStr)
                        ? new Date(`${toStr}T23:59:59.999Z`)
                        : new Date(toStr);
            }
            filter.createdAt = dateFilter;
        }

        if (query.partId) {
            const targetPartId = new Types.ObjectId(query.partId);
            const isFirstPart = parts[0]?._id.toString() === query.partId;

            if (isFirstPart) {
                // Users with explicit currentPartId = Part 1 OR users with no UserProgress / null currentPartId
                const otherPartProgress = await this.userProgressModel
                    .find({ currentPartId: { $nin: [null, targetPartId] } })
                    .select('userId')
                    .lean()
                    .exec();
                const excludedUserIds = otherPartProgress.map((p) => p.userId);
                if (excludedUserIds.length > 0) {
                    filter._id = { $nin: excludedUserIds };
                }
            } else {
                const matchingProgress = await this.userProgressModel
                    .find({ currentPartId: targetPartId })
                    .select('userId')
                    .lean()
                    .exec();
                const matchingUserIds = matchingProgress.map((p) => p.userId);
                if (matchingUserIds.length === 0) {
                    return null;
                }
                filter._id = { $in: matchingUserIds };
            }
        }

        return filter;
    }

    private async hydrateLearnerRows(
        users: any[],
        parts: any[],
        totalPublishedLessons: number,
    ) {
        if (users.length === 0) return [];

        const userIds = users.map((u) => u._id);
        const progressDocs = await this.userProgressModel
            .find({ userId: { $in: userIds } })
            .lean()
            .exec();

        const progressByUserId = new Map(progressDocs.map((p) => [p.userId.toString(), p]));
        const partById = new Map(parts.map((p) => [p._id.toString(), p]));
        const defaultPart = parts[0] ?? null;

        return users.map((user) => {
            const uid = user._id.toString();
            const progress = progressByUserId.get(uid) ?? null;
            const currentPartDoc =
                (progress?.currentPartId ? partById.get(progress.currentPartId.toString()) : undefined) ??
                defaultPart;

            const completedLessonsCount = progress?.completedLessonIds?.length ?? 0;
            const completedDaysCount = progress?.completedDayIds?.length ?? 0;
            const percentage =
                totalPublishedLessons > 0
                    ? Math.min(100, Math.round((completedLessonsCount / totalPublishedLessons) * 100))
                    : 0;

            return {
                id: uid,
                name: user.name,
                email: user.email,
                avatar: user.avatar ?? null,
                status: user.isActive === false ? LearnerAccountStatus.DEACTIVATED : LearnerAccountStatus.ACTIVE,
                isActive: user.isActive !== false,
                currentPart: currentPartDoc
                    ? {
                          id: currentPartDoc._id.toString(),
                          partNameAr: currentPartDoc.partNameAr,
                          partNameEn: currentPartDoc.partNameEn,
                          order: currentPartDoc.order ?? 1,
                          color: currentPartDoc.color ?? null,
                      }
                    : null,
                progress: {
                    completedLessonsCount,
                    totalPublishedLessons,
                    completedDaysCount,
                    totalPoints: progress?.totalPoints ?? 0,
                    percentage,
                },
                registeredAt: user.createdAt ?? null,
                lastActivityAt: this.resolveLastActivity(user, progress),
            };
        });
    }

    private resolveLastActivity(user: any, progress: any): string | Date | null {
        if (progress?.lastActiveLocalDate) {
            return progress.lastActiveLocalDate;
        }
        if (progress?.updatedAt) {
            return progress.updatedAt;
        }
        return user?.updatedAt ?? user?.createdAt ?? null;
    }

    private formatRowsAsCsv(rows: any[], lang: AppLanguage | 'ar' | 'en'): string {
        const isAr = lang === AppLanguage.AR;
        const headers = isAr
            ? [
                  'المعرّف',
                  'الاسم',
                  'البريد الإلكتروني',
                  'الجزء الحالي',
                  'نسبة التقدم',
                  'الدروس المكتملة',
                  'الحالة',
                  'تاريخ التسجيل',
                  'آخر نشاط',
              ]
            : [
                  'ID',
                  'Name',
                  'Email',
                  'Current Part',
                  'Progress (%)',
                  'Completed Lessons',
                  'Status',
                  'Registered At',
                  'Last Activity',
              ];

        const lines = [headers.map((h) => this.escapeCsvCell(h)).join(',')];

        for (const row of rows) {
            const partLabel = row.currentPart
                ? isAr
                    ? row.currentPart.partNameAr
                    : row.currentPart.partNameEn
                : '';
            const statusLabel =
                row.status === LearnerAccountStatus.DEACTIVATED
                    ? isAr
                        ? 'معطّل'
                        : 'Deactivated'
                    : isAr
                      ? 'نشط'
                      : 'Active';
            const registeredStr = row.registeredAt ? new Date(row.registeredAt).toISOString().slice(0, 10) : '';
            const lastActivityStr =
                row.lastActivityAt instanceof Date
                    ? row.lastActivityAt.toISOString().slice(0, 10)
                    : typeof row.lastActivityAt === 'string'
                      ? row.lastActivityAt.slice(0, 10)
                      : '';

            const cells = [
                row.id,
                row.name,
                row.email,
                partLabel,
                `${row.progress?.percentage ?? 0}%`,
                `${row.progress?.completedLessonsCount ?? 0}/${row.progress?.totalPublishedLessons ?? 0}`,
                statusLabel,
                registeredStr,
                lastActivityStr,
            ];

            lines.push(cells.map((c) => this.escapeCsvCell(c)).join(','));
        }

        // UTF-8 BOM ensures Arabic renders cleanly when opened in Microsoft Excel
        return `\uFEFF${lines.join('\r\n')}`;
    }

    private escapeCsvCell(value: unknown): string {
        let str = value === null || value === undefined ? '' : String(value);
        // Neutralize spreadsheet formula injection
        if (/^[=+\-@\t\r]/.test(str)) {
            str = `'${str}`;
        }
        if (/[",\r\n]/.test(str)) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }
}
