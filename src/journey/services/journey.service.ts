import {
    BadRequestException,
    ForbiddenException,
    Injectable,
    NotFoundException,
    Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { UserProgress } from '../schemas/user-progress.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { Day } from '../../days/schemas/day.schema.js';
import { formatDayPhases } from '../../days/enums/phase-type.enum.js';
import { Step } from '../../steps/schemas/step.schema.js';
import { DayProgressStatus, LessonProgressStatus } from '../enums/journey.enum.js';
import { GetJourneyQueryDto } from '../dtos/get-journey-query.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from '../../common/cache/app-cache.service.js';
import { User } from '../../auth/schemas/user.schema.js';
import {
    POINTS_PER_COMPLETED_DAY,
    computeUpdatedStreak,
    getLiveStreak,
    getLocalDateString,
    isValidIanaTimezone,
} from '../utils/streak.util.js';

@Injectable()
export class JourneyService {
    constructor(
        @InjectModel(UserProgress.name) private userProgressModel: Model<UserProgress>,
        @InjectModel(Part.name) private partModel: Model<Part>,
        @InjectModel(Unit.name) private unitModel: Model<Unit>,
        @InjectModel(Lesson.name) private lessonModel: Model<Lesson>,
        @InjectModel(Day.name) private dayModel: Model<Day>,
        @InjectModel(Step.name) private stepModel: Model<Step>,
        @Optional() private readonly cache?: AppCacheService,
        @Optional() @InjectModel(User.name) private readonly userModel?: Model<User>,
    ) { }

    /**
     * Fetches the shared published curriculum tree (parts, units, lessons), cached in-memory
     * and automatically invalidated whenever any admin curriculum write occurs.
     */
    private async getPublishedCurriculumTree() {
        const loader = async () => {
            const [parts, units, lessons] = await Promise.all([
                this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
                this.unitModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
                this.lessonModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            ]);
            return { parts, units, lessons };
        };

        if (this.cache) {
            return this.cache.getOrSet(
                `${CACHE_PREFIX.CURRICULUM}journey:tree`,
                CACHE_TTL_MS.CURRICULUM,
                loader,
            );
        }

        return loader();
    }

    /**
     * Retrieves the educational journey for the given user.
     * Also records daily app-open activity (once per local calendar day) to update the learner's streak.
     */
    async getLearningJourney(
        userId: string,
        query: GetJourneyQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        deviceTimezone?: string,
        now: Date = new Date(),
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);

        // Fetch shared published curriculum tree (cached) in chronological order
        const { parts, units, lessons } = await this.getPublishedCurriculumTree();

        if (parts.length === 0) {
            return {
                message: msg.journeyRetrievedSuccess,
                parts: [],
            };
        }

        // Fetch or initialize user progress
        const progress = await this.getOrCreateUserProgress(userId, parts, units, lessons);

        // Update app-open streak once per local calendar day on GET /journey
        const effectiveTimezone = await this.resolveEffectiveTimezone(userId, deviceTimezone);
        const todayLocalDate = getLocalDateString(now, effectiveTimezone);
        const previousActiveDate = progress.lastActiveLocalDate ?? progress.lastCompletedLocalDate ?? null;

        if (previousActiveDate !== todayLocalDate) {
            const updatedStreak = computeUpdatedStreak({
                currentStreak: progress.currentStreak ?? 0,
                longestStreak: progress.longestStreak ?? 0,
                lastActiveLocalDate: previousActiveDate,
                activityLocalDate: todayLocalDate,
            });
            progress.currentStreak = updatedStreak.currentStreak;
            progress.longestStreak = updatedStreak.longestStreak;
            progress.lastActiveLocalDate = updatedStreak.lastActiveLocalDate;

            if (typeof progress.save === 'function') {
                await progress.save();
            }
        }

        // Build lookup sets for quick completion and current position checks
        const completedPartSet = new Set(progress.completedPartIds.map((id) => id.toString()));
        const completedUnitSet = new Set(progress.completedUnitIds.map((id) => id.toString()));
        const completedLessonSet = new Set(progress.completedLessonIds.map((id) => id.toString()));

        const currentUnitIdStr = progress.currentUnitId?.toString();

        // Group units by partId
        const unitsByPartId = new Map<string, typeof units>();
        for (const unit of units) {
            const pId = unit.partId.toString();
            if (!unitsByPartId.has(pId)) {
                unitsByPartId.set(pId, []);
            }
            unitsByPartId.get(pId)!.push(unit);
        }

        // Group lessons by unitId
        const lessonsByUnitId = new Map<string, typeof lessons>();
        for (const lesson of lessons) {
            const uId = lesson.unitId.toString();
            if (!lessonsByUnitId.has(uId)) {
                lessonsByUnitId.set(uId, []);
            }
            lessonsByUnitId.get(uId)!.push(lesson);
        }

        const formattedParts: any[] = [];

        for (let partIndex = 0; partIndex < parts.length; partIndex++) {
            const part = parts[partIndex];
            const partIdStr = part._id.toString();
            const partUnits = unitsByPartId.get(partIdStr) || [];

            // Check if all units in this part are completed
            const allUnitsCompleted =
                partUnits.length > 0 &&
                partUnits.every((u) => completedUnitSet.has(u._id.toString()));

            const isPartCompleted = completedPartSet.has(partIdStr) || allUnitsCompleted;
            // Part 1 and Part 2 are always unlocked from the start; Part 3+ requires the previous part to be completed
            const isPartAvailable = this.isPartUnlocked(partIndex, parts, units, progress);

            // Optional filter: if query requested only available parts
            if (query.onlyAvailable === 'true' && !isPartAvailable) {
                continue;
            }

            // Units inside this part that the user has reached / gone through
            const formattedUnits: any[] = [];

            if (isPartAvailable) {
                const activeLessonIdInPart = this.getActiveLessonIdInPart(
                    partUnits,
                    lessonsByUnitId,
                    completedLessonSet,
                );
                const firstIncompleteUnitId = partUnits
                    .find((u) => {
                        const uId = u._id.toString();
                        const uLessons = lessonsByUnitId.get(uId) || [];
                        const allDone =
                            uLessons.length > 0 &&
                            uLessons.every((l) => completedLessonSet.has(l._id.toString()));
                        return !completedUnitSet.has(uId) && !allDone;
                    })
                    ?._id.toString();

                for (let unitIndex = 0; unitIndex < partUnits.length; unitIndex++) {
                    const unit = partUnits[unitIndex];
                    const unitIdStr = unit._id.toString();
                    const unitLessons = lessonsByUnitId.get(unitIdStr) || [];

                    // Check if all lessons in this unit are completed
                    const allLessonsCompleted =
                        unitLessons.length > 0 &&
                        unitLessons.every((l) => completedLessonSet.has(l._id.toString()));

                    const isUnitCompleted = completedUnitSet.has(unitIdStr) || allLessonsCompleted;
                    const isUnitCurrent =
                        currentUnitIdStr === unitIdStr || firstIncompleteUnitId === unitIdStr;
                    const isUnitReached = unitIndex === 0 || isUnitCompleted || isUnitCurrent;

                    // Include units the user has reached/passed through inside this unlocked part (always include its first unit)
                    if (isUnitReached) {
                        const formattedLessons = unitLessons.map((lesson) => {
                            const lessonIdStr = lesson._id.toString();
                            let status: LessonProgressStatus;

                            if (completedLessonSet.has(lessonIdStr)) {
                                status = LessonProgressStatus.COMPLETED;
                            } else if (activeLessonIdInPart === lessonIdStr) {
                                status = LessonProgressStatus.CURRENT;
                            } else {
                                status = LessonProgressStatus.LOCKED;
                            }

                            return {
                                id: lessonIdStr,
                                nameAr: lesson.nameAr,
                                nameEn: lesson.nameEn,
                                days: lesson.days,
                                fromPage: lesson.fromPage,
                                toPage: lesson.toPage,
                                order: lesson.order ?? 1,
                                status,
                            };
                        });

                        formattedUnits.push({
                            id: unitIdStr,
                            nameAr: unit.nameAr,
                            nameEn: unit.nameEn,
                            labelAr: unit.labelAr,
                            labelEn: unit.labelEn,
                            order: unit.order ?? 1,
                            isCompleted: isUnitCompleted,
                            lessonsCount: unitLessons.length,
                            completedLessonsCount: unitLessons.filter((l) =>
                                completedLessonSet.has(l._id.toString()),
                            ).length,
                            lessons: formattedLessons,
                        });
                    }
                }
            }

            const partLessons = partUnits.flatMap((u) => lessonsByUnitId.get(u._id.toString()) || []);
            const partCompletedLessonsCount = partLessons.filter((l) =>
                completedLessonSet.has(l._id.toString()),
            ).length;
            const partCompletedUnitsCount = partUnits.filter((u) => {
                const uLessons = lessonsByUnitId.get(u._id.toString()) || [];
                const allDone =
                    uLessons.length > 0 &&
                    uLessons.every((l) => completedLessonSet.has(l._id.toString()));
                return completedUnitSet.has(u._id.toString()) || allDone;
            }).length;

            formattedParts.push({
                id: partIdStr,
                partNameAr: part.partNameAr,
                partNameEn: part.partNameEn,
                color: part.color ?? null,
                order: part.order ?? 1,
                isAvailable: isPartAvailable,
                isCompleted: isPartCompleted,
                certificateEligible: isPartCompleted,
                totalUnitsCount: partUnits.length,
                completedUnitsCount: partCompletedUnitsCount,
                totalLessonsCount: partLessons.length,
                completedLessonsCount: partCompletedLessonsCount,
                progressPercentage:
                    partLessons.length > 0
                        ? Math.round((partCompletedLessonsCount / partLessons.length) * 100)
                        : 0,
                units: formattedUnits,
            });
        }

        const metrics = this.buildProgressMetrics(progress, effectiveTimezone, now);
        const certificates = this.buildCertificatesSummary(parts, units, progress);

        return {
            message: msg.journeyRetrievedSuccess,
            parts: formattedParts,
            metrics,
            certificates,
        };
    }

    /**
     * Returns authoritative learner progress summary (points, streak, completed counts,
     * certificate eligibility, and next eligible action).
     */
    async getProgressSummary(
        userId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        deviceTimezone?: string,
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);

        const { parts, units, lessons } = await this.getPublishedCurriculumTree();
        const progress = await this.getOrCreateUserProgress(userId, parts, units, lessons);
        const effectiveTimezone = await this.resolveEffectiveTimezone(userId, deviceTimezone);
        const metrics = this.buildProgressMetrics(progress, effectiveTimezone);
        const certificates = this.buildCertificatesSummary(parts, units, progress);
        const part2Unlocked = this.isPart2Unlocked(parts, units, progress);
        const part3Unlocked = this.isPartUnlocked(2, parts, units, progress);
        const nextAction = this.buildNextAction(progress, false, false, null);

        return {
            message: msg.journeyProgressSummaryRetrievedSuccess,
            metrics,
            part2Unlocked,
            part3Unlocked,
            certificates,
            nextAction,
        };
    }

    /**
     * Retrieves the days of a specific lesson with their learning progress status:
     * CURRENT, COMPLETED, or LOCKED.
     */
    async getLessonDays(
        userId: string,
        lessonId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);
        this.validateLessonId(lessonId, msg);

        const lesson = await this.lessonModel.findById(lessonId).lean().exec();
        if (!lesson || lesson.isPublished === false) {
            throw new NotFoundException(msg.lessonNotFound);
        }

        // Fetch all published days linked to this lesson ordered by order
        const [days, parts, units, lessons] = await Promise.all([
            this.dayModel.find({ lessonId: lesson._id, isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.unitModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.lessonModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
        ]);

        const progress = await this.getOrCreateUserProgress(userId, parts, units, lessons);

        const completedDaySet = new Set(progress.completedDayIds.map((id) => id.toString()));

        const lessonStatus = this.resolveLessonStatus(lessonId, parts, units, lessons, progress);

        // Determine active current day in this lesson if current
        let activeDayIdStr: string | undefined;
        if (lessonStatus === LessonProgressStatus.CURRENT) {
            const currentDayInLesson = days.find((d) => d._id.toString() === progress.currentDayId?.toString());
            if (currentDayInLesson && !completedDaySet.has(currentDayInLesson._id.toString())) {
                activeDayIdStr = currentDayInLesson._id.toString();
            } else {
                // First incomplete day in this lesson
                const firstIncompleteDay = days.find((d) => !completedDaySet.has(d._id.toString()));
                activeDayIdStr = firstIncompleteDay?._id.toString();
            }
        }

        const formattedDays = days.map((day) => {
            const dayIdStr = day._id.toString();
            let status: DayProgressStatus;

            if (lessonStatus === LessonProgressStatus.COMPLETED) {
                status = DayProgressStatus.COMPLETED;
            } else if (lessonStatus === LessonProgressStatus.LOCKED) {
                status = DayProgressStatus.LOCKED;
            } else {
                // Lesson is CURRENT
                if (completedDaySet.has(dayIdStr)) {
                    status = DayProgressStatus.COMPLETED;
                } else if (activeDayIdStr && dayIdStr === activeDayIdStr) {
                    status = DayProgressStatus.CURRENT;
                } else {
                    status = DayProgressStatus.LOCKED;
                }
            }

            return {
                id: dayIdStr,
                nameAr: day.nameAr,
                nameEn: day.nameEn,
                headerTextAr: day.headerTextAr,
                headerTextEn: day.headerTextEn,
                purposeAr: day.purposeAr,
                purposeEn: day.purposeEn,
                fromPage: day.fromPage,
                toPage: day.toPage,
                pattern: day.pattern,
                expectedTime: day.expectedTime,
                order: day.order ?? 1,
                status,
            };
        });

        const totalExpectedTime = days.reduce((sum, d) => sum + (d.expectedTime ?? 15), 0);

        return {
            message: msg.lessonDaysRetrievedSuccess,
            lesson: {
                id: lesson._id.toString(),
                nameAr: lesson.nameAr,
                nameEn: lesson.nameEn,
                days: lesson.days,
                totalExpectedTime,
                fromPage: lesson.fromPage,
                toPage: lesson.toPage,
                order: lesson.order ?? 1,
                status: lessonStatus,
            },
            days: formattedDays,
        };
    }

    /**
     * Retrieves the details of a specific day, including user progress status
     * (CURRENT, COMPLETED, LOCKED), formatted phases with Arabic/English descriptions,
     * and the day's interactive steps payload (empty when the day is LOCKED).
     */
    async getDayDetails(
        userId: string,
        dayId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const { day, dayStatus, lesson, part } = await this.resolveDayWithStatus(userId, dayId, lang);

        let formattedSteps: Array<Record<string, unknown>> = [];
        if (dayStatus !== DayProgressStatus.LOCKED) {
            const steps = await this.stepModel
                .find({ dayId: day._id })
                .sort({ order: 1, createdAt: 1 })
                .lean()
                .exec();

            formattedSteps = steps.map((step) => ({
                id: step._id.toString(),
                phaseType: step.phaseType,
                ...(step.tabNameAr && { tabNameAr: step.tabNameAr }),
                ...(step.tabNameEn && { tabNameEn: step.tabNameEn }),
                layoutType: step.layoutType,
                order: step.order ?? 1,
                data: step.data,
            }));
        }

        return {
            message: msg.dayRetrievedSuccess,
            day: {
                id: day._id.toString(),
                nameAr: day.nameAr,
                nameEn: day.nameEn,
                headerTextAr: day.headerTextAr,
                headerTextEn: day.headerTextEn,
                hintAr: day.hintAr,
                hintEn: day.hintEn,
                purposeAr: day.purposeAr,
                purposeEn: day.purposeEn,
                expectedTime: day.expectedTime ?? 15,
                status: dayStatus,
                phases: formatDayPhases(day.dayPhases ?? []),
            },
            steps: {
                message:
                    dayStatus === DayProgressStatus.LOCKED
                        ? msg.dayLocked
                        : msg.dayStepsRetrievedSuccess,
                partNameAr: part?.partNameAr ?? '',
                partNameEn: part?.partNameEn ?? '',
                lessonNameAr: lesson?.nameAr ?? '',
                lessonNameEn: lesson?.nameEn ?? '',
                steps: formattedSteps,
            },
        };
    }

    /**
     * Resolves a published day and computes its progress status for the user.
     */
    private async resolveDayWithStatus(
        userId: string,
        dayId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);

        if (!isValidObjectId(dayId)) {
            throw new BadRequestException(msg.invalidDayId);
        }

        const day = await this.dayModel.findById(dayId).lean().exec();
        if (!day || day.isPublished === false) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const [{ parts, units, lessons }, lesson] = await Promise.all([
            this.getPublishedCurriculumTree(),
            this.lessonModel.findById(day.lessonId).lean().exec(),
        ]);
        if (lesson && lesson.isPublished === false) {
            throw new NotFoundException(msg.lessonNotFound);
        }

        const resolvedLesson = lesson ?? lessons.find((l) => l._id.toString() === day.lessonId.toString()) ?? null;
        const resolvedUnit = resolvedLesson
            ? (units.find((u) => u._id.toString() === resolvedLesson.unitId.toString()) ?? null)
            : null;
        const resolvedPart = resolvedUnit
            ? (parts.find((p) => p._id.toString() === resolvedUnit.partId.toString()) ?? null)
            : null;

        const progress = await this.getOrCreateUserProgress(userId, parts, units, lessons);

        const completedDaySet = new Set(progress.completedDayIds.map((id) => id.toString()));

        const dayIdStr = day._id.toString();
        const lessonIdStr = day.lessonId.toString();
        const lessonStatus = this.resolveLessonStatus(lessonIdStr, parts, units, lessons, progress);

        let dayStatus: DayProgressStatus;

        if (completedDaySet.has(dayIdStr)) {
            dayStatus = DayProgressStatus.COMPLETED;
        } else if (lessonStatus === LessonProgressStatus.COMPLETED) {
            dayStatus = DayProgressStatus.COMPLETED;
        } else if (lessonStatus === LessonProgressStatus.CURRENT) {
            if (
                progress.currentLessonId?.toString() === lessonIdStr &&
                progress.currentDayId?.toString() === dayIdStr
            ) {
                dayStatus = DayProgressStatus.CURRENT;
            } else {
                const daysInLesson = await this.dayModel
                    .find({ lessonId: day.lessonId, isPublished: { $ne: false } })
                    .sort({ order: 1, createdAt: 1 })
                    .lean()
                    .exec();
                const firstIncompleteDay = daysInLesson.find((d) => !completedDaySet.has(d._id.toString()));
                if (firstIncompleteDay && firstIncompleteDay._id.toString() === dayIdStr) {
                    dayStatus = DayProgressStatus.CURRENT;
                } else {
                    dayStatus = DayProgressStatus.LOCKED;
                }
            }
        } else {
            dayStatus = DayProgressStatus.LOCKED;
        }

        return { day, dayStatus, lesson: resolvedLesson, unit: resolvedUnit, part: resolvedPart };
    }

    /**
     * Marks a day as completed (day_completed event):
     * - Rejects LOCKED days (403)
     * - Awards fixed 10 points once per completed Day (idempotent on retries)
     * - Updates consecutive local-calendar-day streak using saved IANA account timezone
     * - Advances to the next Day, or completes Lesson/Unit/Part when all children are complete
     * - Returns authoritative completion flags, metrics, certificate eligibility, and nextAction
     */
    async completeDay(
        userId: string,
        dayId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        deviceTimezone?: string,
        now: Date = new Date(),
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);

        if (!isValidObjectId(dayId)) {
            throw new BadRequestException(msg.invalidDayId);
        }

        const { day, dayStatus, lesson, unit, part } = await this.resolveDayWithStatus(userId, dayId, lang);
        if (dayStatus === DayProgressStatus.LOCKED) {
            throw new ForbiddenException(msg.dayLocked);
        }

        const [parts, units, lessons, daysInLesson] = await Promise.all([
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.unitModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.lessonModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.dayModel.find({ lessonId: day.lessonId, isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
        ]);

        const progress = await this.getOrCreateUserProgress(userId, parts, units, lessons);
        const effectiveTimezone = await this.resolveEffectiveTimezone(userId, deviceTimezone);

        const dayObjId = new Types.ObjectId(dayId);
        const existingCompletedDaySet = new Set((progress.completedDayIds ?? []).map((id) => id.toString()));
        const existingAwardedDaySet = new Set(
            (progress.dayCompletions ?? []).map((record) => record.dayId.toString()),
        );
        const alreadyCompleted = existingCompletedDaySet.has(dayId) || existingAwardedDaySet.has(dayId);

        const lessonIdStr = day.lessonId.toString();
        const unitIdStr = unit?._id.toString() ?? lesson?.unitId?.toString() ?? null;
        const partIdStr = part?._id.toString() ?? null;

        const wasLessonCompletedBefore = (progress.completedLessonIds ?? []).some(
            (id) => id.toString() === lessonIdStr,
        );
        const wasUnitCompletedBefore = unitIdStr
            ? (progress.completedUnitIds ?? []).some((id) => id.toString() === unitIdStr)
            : false;
        const wasPartCompletedBefore = partIdStr
            ? (progress.completedPartIds ?? []).some((id) => id.toString() === partIdStr)
            : false;

        let pointsAwarded = 0;

        if (!alreadyCompleted) {
            if (!existingCompletedDaySet.has(dayId)) {
                progress.completedDayIds.push(dayObjId);
            }

            const completionLocalDate = getLocalDateString(now, effectiveTimezone);
            pointsAwarded = POINTS_PER_COMPLETED_DAY;
            progress.totalPoints = (progress.totalPoints ?? 0) + pointsAwarded;

            if (!Array.isArray(progress.dayCompletions)) {
                progress.dayCompletions = [];
            }
            progress.dayCompletions.push({
                dayId: dayObjId,
                completedAt: now,
                localDate: completionLocalDate,
                timezone: effectiveTimezone,
                pointsAwarded,
            });
            progress.lastCompletedLocalDate = completionLocalDate;
        }

        const completedDaySet = new Set((progress.completedDayIds ?? []).map((id) => id.toString()));

        // A Lesson completes only after ALL of its published Days are complete
        const allDaysCompleted =
            daysInLesson.length > 0 &&
            daysInLesson.every((d) => completedDaySet.has(d._id.toString()));

        if (allDaysCompleted) {
            if (typeof progress.save === 'function') {
                await progress.save();
            }
            // Automatically complete the lesson and advance curriculum pointers
            await this.completeLesson(userId, lessonIdStr, lang);
        } else {
            // Find next incomplete day in this lesson
            const nextDay = daysInLesson.find((d) => !completedDaySet.has(d._id.toString()));
            if (nextDay) {
                progress.currentDayId = nextDay._id;
            }
            if (typeof progress.save === 'function') {
                await progress.save();
            }
        }

        const updatedProgress = await this.getOrCreateUserProgress(userId, parts, units, lessons);
        const lessonDays = await this.getLessonDays(userId, lessonIdStr, lang);

        const isLessonCompletedNow = (updatedProgress.completedLessonIds ?? []).some(
            (id) => id.toString() === lessonIdStr,
        );
        const isUnitCompletedNow = unitIdStr
            ? (updatedProgress.completedUnitIds ?? []).some((id) => id.toString() === unitIdStr)
            : false;
        const isPartCompletedNow = partIdStr
            ? (updatedProgress.completedPartIds ?? []).some((id) => id.toString() === partIdStr)
            : false;

        const lessonCompleted = isLessonCompletedNow && !wasLessonCompletedBefore;
        const unitCompleted = isUnitCompletedNow && !wasUnitCompletedBefore;
        const partCompleted = isPartCompletedNow && !wasPartCompletedBefore;

        let unlockedPart: { id: string; partNameAr: string; partNameEn: string; order: number } | null = null;
        if (partCompleted && partIdStr) {
            const completedPartIndex = parts.findIndex((p) => p._id.toString() === partIdStr);
            // Part 2 (index 1) is already unlocked from the start; only completing Part 2+ newly unlocks the next part
            const nextPartDoc = completedPartIndex >= 1 ? parts[completedPartIndex + 1] : undefined;
            if (nextPartDoc) {
                unlockedPart = {
                    id: nextPartDoc._id.toString(),
                    partNameAr: nextPartDoc.partNameAr,
                    partNameEn: nextPartDoc.partNameEn,
                    order: nextPartDoc.order ?? completedPartIndex + 2,
                };
            }
        }

        const metrics = this.buildProgressMetrics(updatedProgress, effectiveTimezone, now);
        const certificates = this.buildCertificatesSummary(parts, units, updatedProgress);
        const part2Unlocked = this.isPart2Unlocked(parts, units, updatedProgress);
        const part3Unlocked = this.isPartUnlocked(2, parts, units, updatedProgress);
        const nextAction = this.buildNextAction(
            updatedProgress,
            isLessonCompletedNow,
            isPartCompletedNow,
            unlockedPart,
        );

        return {
            ...lessonDays,
            message: msg.dayProgressUpdatedSuccess,
            completion: {
                event: 'day_completed' as const,
                alreadyCompleted,
                dayCompleted: true,
                lessonCompleted: isLessonCompletedNow,
                lessonNewlyCompleted: lessonCompleted,
                unitCompleted: isUnitCompletedNow,
                unitNewlyCompleted: unitCompleted,
                partCompleted: isPartCompletedNow,
                partNewlyCompleted: partCompleted,
                unlockedPart,
                part2Unlocked,
                part3Unlocked,
                pointsAwarded,
                fixedDayPoints: POINTS_PER_COMPLETED_DAY,
                completedDayId: dayId,
                completedLessonId: isLessonCompletedNow ? lessonIdStr : null,
                completedPartId: isPartCompletedNow ? partIdStr : null,
            },
            metrics,
            certificates,
            nextAction,
        };
    }

    /**
     * Marks a lesson as completed for the user and advances the journey pointer to the next lesson/unit/part.
     */
    async completeLesson(
        userId: string,
        lessonId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);
        this.validateLessonId(lessonId, msg);

        const lesson = await this.lessonModel.findById(lessonId).exec();
        if (!lesson || lesson.isPublished === false) {
            throw new NotFoundException(msg.lessonNotFound);
        }

        // Fetch shared published curriculum tree (cached) in chronological order
        const { parts, units, lessons } = await this.getPublishedCurriculumTree();

        const progress = await this.getOrCreateUserProgress(userId, parts, units, lessons);

        // Add to completedLessonIds if not already added
        const lessonObjId = new Types.ObjectId(lessonId);
        if (!progress.completedLessonIds.some((id) => id.toString() === lessonId)) {
            progress.completedLessonIds.push(lessonObjId);
        }

        const completedLessonSet = new Set(progress.completedLessonIds.map((id) => id.toString()));

        // Check if all lessons in the current unit are completed
        const unitIdStr = lesson.unitId.toString();
        const lessonsInUnit = lessons.filter(
            (l) => l.unitId.toString() === unitIdStr && l.isPublished !== false,
        );
        const allLessonsInUnitCompleted = lessonsInUnit.every((l) => completedLessonSet.has(l._id.toString()));

        if (allLessonsInUnitCompleted) {
            const unitObjId = new Types.ObjectId(unitIdStr);
            if (!progress.completedUnitIds.some((id) => id.toString() === unitIdStr)) {
                progress.completedUnitIds.push(unitObjId);
            }
        }

        const completedUnitSet = new Set(progress.completedUnitIds.map((id) => id.toString()));

        // Find the unit to check its part
        const currentUnit = units.find((u) => u._id.toString() === unitIdStr);
        if (currentUnit) {
            const partIdStr = currentUnit.partId.toString();
            const unitsInPart = units.filter((u) => u.partId.toString() === partIdStr && u.isPublished !== false);
            const allUnitsInPartCompleted = unitsInPart.every((u) => completedUnitSet.has(u._id.toString()));

            if (allUnitsInPartCompleted) {
                const partObjId = new Types.ObjectId(partIdStr);
                if (!progress.completedPartIds.some((id) => id.toString() === partIdStr)) {
                    progress.completedPartIds.push(partObjId);
                }
            }
        }

        // Advance current pointer to the next incomplete lesson in the current/subsequent unlocked parts first,
        // then fall back to any earlier unlocked part (e.g., if the learner completed Part 2/3 before finishing Part 1).
        let nextLesson: (typeof lessons)[0] | undefined;
        let nextUnit: (typeof units)[0] | undefined;
        let nextPart: (typeof parts)[0] | undefined;

        const completedPartIndex = currentUnit
            ? parts.findIndex((p) => p._id.toString() === currentUnit.partId.toString())
            : 0;
        const startIdx = completedPartIndex >= 0 ? completedPartIndex : 0;
        const searchOrder: number[] = [];
        for (let i = startIdx; i < parts.length; i++) searchOrder.push(i);
        for (let i = 0; i < startIdx; i++) searchOrder.push(i);

        for (const pIdx of searchOrder) {
            if (!this.isPartUnlocked(pIdx, parts, units, progress)) {
                continue;
            }
            const p = parts[pIdx];
            const pUnits = units.filter((u) => u.partId.toString() === p._id.toString() && u.isPublished !== false);
            for (const u of pUnits) {
                const uLessons = lessons.filter(
                    (l) => l.unitId.toString() === u._id.toString() && l.isPublished !== false,
                );
                for (const l of uLessons) {
                    if (!completedLessonSet.has(l._id.toString())) {
                        nextLesson = l;
                        nextUnit = u;
                        nextPart = p;
                        break;
                    }
                }
                if (nextLesson) break;
            }
            if (nextLesson) break;
        }

        if (nextLesson && nextUnit && nextPart) {
            progress.currentLessonId = nextLesson._id;
            progress.currentUnitId = nextUnit._id;
            progress.currentPartId = nextPart._id;

            // Set currentDayId to the first published day of the next lesson
            const nextLessonDays = await this.dayModel
                .find({ lessonId: nextLesson._id, isPublished: { $ne: false } })
                .sort({ order: 1, createdAt: 1 })
                .lean()
                .exec();
            progress.currentDayId = nextLessonDays[0]?._id ?? undefined;
        } else {
            // All lessons completed in the whole curriculum!
            progress.currentLessonId = undefined;
            progress.currentUnitId = undefined;
            progress.currentPartId = undefined;
            progress.currentDayId = undefined;
        }

        await progress.save();

        return {
            message: msg.journeyProgressUpdatedSuccess,
            journey: await this.getLearningJourney(userId, {}, lang),
        };
    }

    /**
     * Resets the user's journey progress to the very beginning.
     */
    async resetProgress(
        userId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);

        const [parts, units, lessons] = await Promise.all([
            this.partModel.find().sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.unitModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
            this.lessonModel.find({ isPublished: { $ne: false } }).sort({ order: 1, createdAt: 1 }).lean().exec(),
        ]);

        await this.userProgressModel.deleteOne({ userId: new Types.ObjectId(userId) }).exec();
        await this.getOrCreateUserProgress(userId, parts, units, lessons);

        return {
            message: msg.journeyProgressResetSuccess,
            journey: await this.getLearningJourney(userId, {}, lang),
        };
    }

    /**
     * Finds existing progress or initializes a new one pointing to the first part/unit/lesson/day.
     */
    private async getOrCreateUserProgress(
        userId: string,
        parts: any[],
        units: any[],
        lessons: any[],
    ): Promise<UserProgress> {
        let progress = await this.userProgressModel
            .findOne({ userId: new Types.ObjectId(userId) })
            .exec();

        if (!progress) {
            const firstPart = parts[0];
            const firstUnit = firstPart
                ? units.find((u) => u.partId.toString() === firstPart._id.toString() && u.isPublished !== false)
                : undefined;
            const firstLesson = firstUnit
                ? lessons.find((l) => l.unitId.toString() === firstUnit._id.toString() && l.isPublished !== false)
                : undefined;

            let firstDayId: Types.ObjectId | undefined;
            if (firstLesson) {
                const firstDay = await this.dayModel
                    .findOne({ lessonId: firstLesson._id, isPublished: { $ne: false } })
                    .sort({ order: 1, createdAt: 1 })
                    .lean()
                    .exec();
                firstDayId = firstDay?._id;
            }

            progress = await this.userProgressModel.create({
                userId: new Types.ObjectId(userId),
                currentPartId: firstPart?._id,
                currentUnitId: firstUnit?._id,
                currentLessonId: firstLesson?._id,
                currentDayId: firstDayId,
                completedPartIds: [],
                completedUnitIds: [],
                completedLessonIds: [],
                completedDayIds: [],
                completedStepIds: [],
            });

            return progress;
        }

        // Self-heal stale or missing pointers on existing UserProgress documents
        const completedLessonSet = new Set(
            (progress.completedLessonIds ?? []).map((id) => id.toString()),
        );
        const allPublishedLessonsCompleted =
            lessons.length > 0 &&
            lessons.every((l) => completedLessonSet.has(l._id.toString()));

        if (!allPublishedLessonsCompleted && parts.length > 0) {
            const partIdSet = new Set(parts.map((p) => p._id.toString()));
            const unitIdSet = new Set(units.map((u) => u._id.toString()));
            const lessonIdSet = new Set(lessons.map((l) => l._id.toString()));

            const hasValidPart = Boolean(progress.currentPartId && partIdSet.has(progress.currentPartId.toString()));
            const hasValidUnit = Boolean(progress.currentUnitId && unitIdSet.has(progress.currentUnitId.toString()));
            const hasValidLesson = Boolean(progress.currentLessonId && lessonIdSet.has(progress.currentLessonId.toString()));

            if (!hasValidPart || (!hasValidUnit && units.length > 0) || (!hasValidLesson && lessons.length > 0)) {
                let targetPart = parts[0];
                let targetUnit = targetPart
                    ? units.find((u) => u.partId.toString() === targetPart._id.toString() && u.isPublished !== false)
                    : undefined;
                let targetLesson = targetUnit
                    ? lessons.find((l) => l.unitId.toString() === targetUnit._id.toString() && l.isPublished !== false)
                    : undefined;

                // Prefer the first incomplete published lesson across the curriculum if available
                outer: for (const p of parts) {
                    const pUnits = units.filter((u) => u.partId.toString() === p._id.toString() && u.isPublished !== false);
                    for (const u of pUnits) {
                        const uLessons = lessons.filter((l) => l.unitId.toString() === u._id.toString() && l.isPublished !== false);
                        for (const l of uLessons) {
                            if (!completedLessonSet.has(l._id.toString())) {
                                targetPart = p;
                                targetUnit = u;
                                targetLesson = l;
                                break outer;
                            }
                        }
                    }
                }

                let targetDayId = progress.currentDayId;
                if (targetLesson && (!hasValidLesson || !targetDayId)) {
                    const firstDay = await this.dayModel
                        .findOne({ lessonId: targetLesson._id, isPublished: { $ne: false } })
                        .sort({ order: 1, createdAt: 1 })
                        .lean()
                        .exec();
                    targetDayId = firstDay?._id;
                }

                progress.currentPartId = targetPart?._id;
                progress.currentUnitId = targetUnit?._id;
                progress.currentLessonId = targetLesson?._id;
                progress.currentDayId = targetDayId;

                if (typeof progress.save === 'function') {
                    await progress.save();
                }
            }
        }

        return progress;
    }

    /**
     * Retrieves all steps for a specific day across all its phases,
     * including day info and layout-typed step data.
     * Accessible only if the day is CURRENT or COMPLETED (not LOCKED).
     */
    async getDaySteps(
        userId: string,
        dayId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUserId(userId, msg);

        if (!isValidObjectId(dayId)) {
            throw new BadRequestException(msg.invalidDayId);
        }

        // Get day details & verify user progress/access (includes resolved lesson, unit, part)
        const { day, dayStatus, lesson, part } = await this.resolveDayWithStatus(userId, dayId, lang);
        if (dayStatus === DayProgressStatus.LOCKED) {
            throw new ForbiddenException(msg.dayLocked);
        }

        // Fetch all steps belonging to this day ordered by order
        const steps = await this.stepModel
            .find({ dayId: new Types.ObjectId(dayId) })
            .sort({ order: 1, createdAt: 1 })
            .lean()
            .exec();

        const formattedSteps = steps.map((step) => ({
            id: step._id.toString(),
            phaseType: step.phaseType,
            ...(step.tabNameAr && { tabNameAr: step.tabNameAr }),
            ...(step.tabNameEn && { tabNameEn: step.tabNameEn }),
            layoutType: step.layoutType,
            order: step.order ?? 1,
            data: step.data,
        }));

        return {
            message: msg.dayStepsRetrievedSuccess,
            partNameAr: part?.partNameAr ?? '',
            partNameEn: part?.partNameEn ?? '',
            lessonNameAr: lesson?.nameAr ?? '',
            lessonNameEn: lesson?.nameEn ?? '',
            dayPhases: day.dayPhases ?? [],
            steps: formattedSteps,
        };
    }

    private validateUserId(userId: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(userId)) {
            throw new BadRequestException(msg.supportInvalidUserId);
        }
    }

    private validateLessonId(lessonId: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(lessonId)) {
            throw new BadRequestException(msg.invalidLessonId);
        }
    }

    /**
     * Resolves the learner's effective IANA timezone:
     * 1. Saved account/profile timezone takes precedence across devices.
     * 2. If missing, initializes it once from a valid device timezone.
     * 3. Falls back to 'UTC' if neither is set.
     */
    private async resolveEffectiveTimezone(userId: string, deviceTimezone?: string): Promise<string> {
        if (this.userModel) {
            const user = await this.userModel
                .findById(userId)
                .select('timezone')
                .lean()
                .exec();

            if (isValidIanaTimezone(user?.timezone)) {
                return user.timezone.trim();
            }

            if (isValidIanaTimezone(deviceTimezone)) {
                const normalized = deviceTimezone.trim();
                await this.userModel
                    .findByIdAndUpdate(userId, { $set: { timezone: normalized } })
                    .exec();
                return normalized;
            }
        } else if (isValidIanaTimezone(deviceTimezone)) {
            return deviceTimezone.trim();
        }

        return 'UTC';
    }

    private buildProgressMetrics(
        progress: UserProgress,
        effectiveTimezone: string,
        now: Date = new Date(),
    ) {
        const todayLocalDate = getLocalDateString(now, effectiveTimezone);
        const lastActiveDate = progress.lastActiveLocalDate ?? progress.lastCompletedLocalDate ?? null;
        const liveStreak = getLiveStreak({
            currentStreak: progress.currentStreak ?? 0,
            lastActiveLocalDate: lastActiveDate,
            todayLocalDate,
        });

        return {
            totalPoints: progress.totalPoints ?? 0,
            completedDaysCount: progress.completedDayIds?.length ?? 0,
            completedLessonsCount: progress.completedLessonIds?.length ?? 0,
            completedPartsCount: progress.completedPartIds?.length ?? 0,
            currentStreak: liveStreak,
            longestStreak: progress.longestStreak ?? 0,
            lastActiveLocalDate: lastActiveDate,
            lastCompletedLocalDate: progress.lastCompletedLocalDate ?? null,
            timezone: effectiveTimezone,
        };
    }

    private buildCertificatesSummary(parts: any[], units: any[], progress: UserProgress) {
        const completedPartSet = new Set((progress.completedPartIds ?? []).map((id) => id.toString()));
        const completedUnitSet = new Set((progress.completedUnitIds ?? []).map((id) => id.toString()));

        const partsSummary = parts.map((part, index) => {
            const partIdStr = part._id.toString();
            const partUnits = units.filter(
                (u) => u.partId.toString() === partIdStr && u.isPublished !== false,
            );
            const allUnitsCompleted =
                partUnits.length > 0 && partUnits.every((u) => completedUnitSet.has(u._id.toString()));
            const isCompleted = completedPartSet.has(partIdStr) || allUnitsCompleted;

            return {
                partId: partIdStr,
                order: part.order ?? index + 1,
                partNameAr: part.partNameAr,
                partNameEn: part.partNameEn,
                isCompleted,
                certificateEligible: isCompleted,
            };
        });

        return {
            part1Eligible: Boolean(partsSummary[0]?.certificateEligible),
            part2Eligible: Boolean(partsSummary[1]?.certificateEligible),
            part3Eligible: Boolean(partsSummary[2]?.certificateEligible),
            parts: partsSummary,
        };
    }

    /**
     * Part 1 (index 0) and Part 2 (index 1) are always unlocked from the start.
     * Part 3+ (index >= 2) unlocks only after the previous part (e.g. Part 2 for Part 3) is completed.
     */
    private isPartUnlocked(
        partIndex: number,
        parts: any[],
        units: any[],
        progress: UserProgress,
    ): boolean {
        const part = parts[partIndex];
        if (!part) return false;

        if (partIndex === 0 || partIndex === 1) {
            return true;
        }

        const partIdStr = part._id.toString();
        const completedPartSet = new Set((progress.completedPartIds ?? []).map((id) => id.toString()));
        const completedUnitSet = new Set((progress.completedUnitIds ?? []).map((id) => id.toString()));

        if (completedPartSet.has(partIdStr) || progress.currentPartId?.toString() === partIdStr) {
            return true;
        }

        const prevPart = parts[partIndex - 1];
        if (!prevPart) return false;
        const prevPartIdStr = prevPart._id.toString();
        const prevPartUnits = units.filter(
            (u) => u.partId.toString() === prevPartIdStr && u.isPublished !== false,
        );
        const allPrevPartUnitsCompleted =
            prevPartUnits.length > 0 &&
            prevPartUnits.every((u) => completedUnitSet.has(u._id.toString()));

        return completedPartSet.has(prevPartIdStr) || allPrevPartUnitsCompleted;
    }

    /**
     * Returns the first incomplete published lesson ID inside a given unlocked part.
     */
    private getActiveLessonIdInPart(
        partUnits: any[],
        lessonsByUnitId: Map<string, any[]>,
        completedLessonSet: Set<string>,
    ): string | undefined {
        for (const unit of partUnits) {
            const unitLessons = lessonsByUnitId.get(unit._id.toString()) || [];
            for (const lesson of unitLessons) {
                if (!completedLessonSet.has(lesson._id.toString())) {
                    return lesson._id.toString();
                }
            }
        }
        return undefined;
    }

    /**
     * Resolves a lesson's progress status (COMPLETED, CURRENT, or LOCKED) considering
     * independent sequential progression inside every unlocked part (Part 1, Part 2, and Part 3+ once unlocked).
     */
    private resolveLessonStatus(
        lessonId: string,
        parts: any[],
        units: any[],
        lessons: any[],
        progress: UserProgress,
    ): LessonProgressStatus {
        const completedLessonSet = new Set((progress.completedLessonIds ?? []).map((id) => id.toString()));
        if (completedLessonSet.has(lessonId)) {
            return LessonProgressStatus.COMPLETED;
        }

        const targetLesson = lessons.find((l) => l._id.toString() === lessonId);
        if (!targetLesson) {
            return progress.currentLessonId?.toString() === lessonId
                ? LessonProgressStatus.CURRENT
                : LessonProgressStatus.LOCKED;
        }

        const targetUnit = units.find((u) => u._id.toString() === targetLesson.unitId.toString());
        if (!targetUnit) {
            return progress.currentLessonId?.toString() === lessonId
                ? LessonProgressStatus.CURRENT
                : LessonProgressStatus.LOCKED;
        }

        const partIndex = parts.findIndex((p) => p._id.toString() === targetUnit.partId.toString());
        if (partIndex < 0 || !this.isPartUnlocked(partIndex, parts, units, progress)) {
            return LessonProgressStatus.LOCKED;
        }

        const partIdStr = parts[partIndex]._id.toString();
        const partUnits = units.filter((u) => u.partId.toString() === partIdStr && u.isPublished !== false);
        const lessonsByUnitId = new Map<string, any[]>();
        for (const l of lessons) {
            const uId = l.unitId.toString();
            if (!lessonsByUnitId.has(uId)) {
                lessonsByUnitId.set(uId, []);
            }
            lessonsByUnitId.get(uId)!.push(l);
        }

        const activeLessonId = this.getActiveLessonIdInPart(partUnits, lessonsByUnitId, completedLessonSet);
        if (activeLessonId === lessonId || progress.currentLessonId?.toString() === lessonId) {
            return LessonProgressStatus.CURRENT;
        }

        return LessonProgressStatus.LOCKED;
    }

    private isPart2Unlocked(parts: any[], units: any[], progress: UserProgress): boolean {
        return this.isPartUnlocked(1, parts, units, progress);
    }

    private buildNextAction(
        progress: UserProgress,
        lessonCompleted: boolean,
        partCompleted: boolean,
        unlockedPart: { id: string } | null,
    ) {
        const partId = progress.currentPartId?.toString() ?? null;
        const unitId = progress.currentUnitId?.toString() ?? null;
        const lessonId = progress.currentLessonId?.toString() ?? null;
        const dayId = progress.currentDayId?.toString() ?? null;

        if (!partId && !lessonId && !dayId) {
            return {
                type: 'CURRICULUM_COMPLETED' as const,
                partId: null,
                unitId: null,
                lessonId: null,
                dayId: null,
            };
        }

        if (partCompleted && unlockedPart) {
            return {
                type: 'NEXT_PART' as const,
                partId: unlockedPart.id,
                unitId,
                lessonId,
                dayId,
            };
        }

        if (lessonCompleted && lessonId) {
            return {
                type: 'NEXT_LESSON' as const,
                partId,
                unitId,
                lessonId,
                dayId,
            };
        }

        return {
            type: 'NEXT_DAY' as const,
            partId,
            unitId,
            lessonId,
            dayId,
        };
    }
}
