import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { Lesson } from '../schemas/lesson.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import { Day } from '../../days/schemas/day.schema.js';
import { DayPattern } from '../../days/enums/day-pattern.enum.js';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { CreateLessonDto } from '../dtos/create-lesson.dto.js';
import { UpdateLessonDto } from '../dtos/update-lesson.dto.js';
import { GetLessonsQueryDto } from '../dtos/get-lessons-query.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    resequenceOrdersAfterDelete,
    resolveOrderForCreate,
    resolveOrderForUpdate,
} from '../../common/utils/order.util.js';
import { buildPaginationMeta, resolvePagination } from '../../common/utils/pagination.util.js';
import { syncUnitLabels } from '../../common/utils/unit-label.util.js';
import { CurriculumCleanupService } from '../../common/curriculum/curriculum-cleanup.service.js';
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from '../../common/cache/app-cache.service.js';

const UNIT_POPULATE_FIELDS = 'nameAr nameEn labelAr labelEn partId';

@Injectable()
export class LessonService {
    constructor(
        @InjectModel(Lesson.name) private LessonModel: Model<Lesson>,
        @InjectModel(Unit.name) private UnitModel: Model<Unit>,
        @InjectModel(Part.name) private PartModel: Model<Part>,
        @InjectModel(Day.name) private DayModel: Model<Day>,
        private readonly curriculumCleanupService: CurriculumCleanupService,
        @Optional() private readonly cache?: AppCacheService,
    ) { }

    /**
     * Creates a new lesson linked to an existing unit after verifying the unit belongs to partId.
     */
    async createLesson(
        createLessonDto: CreateLessonDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const nameAr = createLessonDto.nameAr.trim();
        const nameEn = createLessonDto.nameEn.trim();
        const { partId, unitId, fromPage, toPage } = createLessonDto;

        this.validatePageRange(fromPage, toPage, msg);
        await this.ensurePartExists(partId, msg);
        await this.ensureUnitExists(unitId, msg, partId);
        await this.ensureUniqueNamesInUnit(msg, unitId, nameAr, nameEn);
        const order = await resolveOrderForCreate(
            this.LessonModel,
            createLessonDto.order,
            msg.lessonOrderAlreadyExists,
            { unitId },
        );

        const isPublished = createLessonDto.isPublished !== undefined ? createLessonDto.isPublished : true;

        const createdLesson = await this.LessonModel.create({
            nameAr,
            nameEn,
            days: 0,
            fromPage,
            toPage,
            isPublished,
            unitId,
            order,
        });

        await syncUnitLabels(this.UnitModel, this.PartModel, this.LessonModel, unitId);
        await createdLesson.populate('unitId', UNIT_POPULATE_FIELDS);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.lessonCreatedSuccess,
            lesson: this.formatLesson(createdLesson),
        };
    }

    /**
     * Retrieves all lessons, optionally filtered by partId, unitId, and/or isPublished.
     */
    async getAllLessons(
        query: GetLessonsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const rawPublished = query.isPublished as unknown;
        const isPublishedFilter =
            rawPublished === true || rawPublished === 'true' || rawPublished === 1 || rawPublished === '1'
                ? true
                : rawPublished === false || rawPublished === 'false' || rawPublished === 0 || rawPublished === '0'
                    ? false
                    : undefined;

        const loader = async () => {
            const msg = getMessages(lang);
            const filter: Record<string, unknown> = {};

            if (isPublishedFilter !== undefined) {
                filter.isPublished = isPublishedFilter;
            }

            if (query.partId) {
                await this.ensurePartExists(query.partId, msg);
            }

            if (query.unitId) {
                await this.ensureUnitExists(query.unitId, msg, query.partId);
                filter.unitId = query.unitId;
            } else if (query.partId) {
                const unitsInPart = await this.UnitModel.find({ partId: query.partId })
                    .select('_id')
                    .lean()
                    .exec();
                const unitIds = unitsInPart.map((u) => u._id);
                filter.unitId = { $in: unitIds };
            }

            const pagination = resolvePagination(query);
            const dbQuery = this.LessonModel.find(filter)
                .sort({ order: 1, createdAt: 1 })
                .populate('unitId', UNIT_POPULATE_FIELDS);

            if (pagination.enabled) {
                dbQuery.skip(pagination.skip).limit(pagination.limit);
            }

            const [lessons, totalItems] = await Promise.all([
                dbQuery.lean().exec(),
                pagination.enabled ? this.LessonModel.countDocuments(filter).exec() : Promise.resolve(0),
            ]);

            const enrichedLessons = await this.attachDaysToLessons(lessons as unknown as Lesson[]);

            return {
                message: msg.lessonsRetrievedSuccess,
                count: enrichedLessons.length,
                ...(pagination.enabled
                    ? { pagination: buildPaginationMeta(totalItems, pagination.page, pagination.limit) }
                    : {}),
                lessons: enrichedLessons,
            };
        };

        if (this.cache) {
            const cacheKey = `${CACHE_PREFIX.CURRICULUM}lessons:list:${lang}:${query.partId ?? 'all'}:${query.unitId ?? 'all'}:${isPublishedFilter ?? 'all'}:${query.page ?? 'all'}:${query.limit ?? 'all'}`;
            return this.cache.getOrSet(cacheKey, CACHE_TTL_MS.CURRICULUM, loader);
        }

        return loader();
    }

    /**
     * Retrieves a single lesson by its identifier, including its days with pattern and dayPhases.
     */
    async getLessonById(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateLessonId(id, msg);

        const loader = async () => {
            const lesson = await this.LessonModel.findById(id)
                .populate('unitId', UNIT_POPULATE_FIELDS)
                .lean()
                .exec();

            if (!lesson) {
                throw new NotFoundException(msg.lessonNotFound);
            }

            const [enrichedLesson] = await this.attachDaysToLessons([lesson as unknown as Lesson]);

            return {
                message: msg.lessonRetrievedSuccess,
                lesson: enrichedLesson,
            };
        };

        if (this.cache) {
            return this.cache.getOrSet(
                `${CACHE_PREFIX.CURRICULUM}lessons:id:${lang}:${id}`,
                CACHE_TTL_MS.CURRICULUM,
                loader,
            );
        }

        return loader();
    }

    /**
     * Partially updates a lesson's fields or moves it to another existing unit.
     */
    async updateLesson(
        id: string,
        updateLessonDto: UpdateLessonDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateLessonId(id, msg);

        const existingLesson = await this.LessonModel.findById(id).exec();
        if (!existingLesson) {
            throw new NotFoundException(msg.lessonNotFound);
        }

        const targetUnitId = updateLessonDto.unitId ?? existingLesson.unitId.toString();
        if (updateLessonDto.partId !== undefined) {
            await this.ensurePartExists(updateLessonDto.partId, msg);
        }
        if (updateLessonDto.unitId !== undefined || updateLessonDto.partId !== undefined) {
            await this.ensureUnitExists(targetUnitId, msg, updateLessonDto.partId);
        }

        const updateData: Partial<{
            nameAr: string;
            nameEn: string;
            fromPage: number;
            toPage: number;
            isPublished: boolean;
            unitId: string;
            order: number;
        }> = {};

        if (updateLessonDto.nameAr !== undefined) {
            updateData.nameAr = updateLessonDto.nameAr.trim();
        }
        if (updateLessonDto.nameEn !== undefined) {
            updateData.nameEn = updateLessonDto.nameEn.trim();
        }
        if (updateLessonDto.fromPage !== undefined) {
            updateData.fromPage = updateLessonDto.fromPage;
        }
        if (updateLessonDto.toPage !== undefined) {
            updateData.toPage = updateLessonDto.toPage;
        }
        if (updateLessonDto.isPublished !== undefined) {
            updateData.isPublished = updateLessonDto.isPublished;
        }
        if (updateLessonDto.unitId !== undefined) {
            updateData.unitId = updateLessonDto.unitId;
        }
        if (updateLessonDto.order !== undefined) {
            updateData.order = updateLessonDto.order;
        }

        if (updateData.fromPage !== undefined || updateData.toPage !== undefined) {
            const effectiveFromPage = updateData.fromPage ?? existingLesson.fromPage;
            const effectiveToPage = updateData.toPage ?? existingLesson.toPage;
            if (effectiveFromPage !== undefined && effectiveToPage !== undefined) {
                this.validatePageRange(effectiveFromPage, effectiveToPage, msg);
            }
        }

        if (
            updateData.nameAr !== undefined ||
            updateData.nameEn !== undefined ||
            updateData.unitId !== undefined
        ) {
            await this.ensureUniqueNamesInUnit(
                msg,
                targetUnitId,
                updateData.nameAr ?? existingLesson.nameAr,
                updateData.nameEn ?? existingLesson.nameEn,
                id,
            );
        }

        const oldUnitId = existingLesson.unitId.toString();
        const movingParent = targetUnitId !== oldUnitId;

        if (movingParent) {
            updateData.order = await resolveOrderForCreate(
                this.LessonModel,
                updateLessonDto.order,
                msg.lessonOrderAlreadyExists,
                { unitId: targetUnitId },
            );
        } else if (updateData.order !== undefined && updateData.order !== existingLesson.order) {
            await resolveOrderForUpdate(
                this.LessonModel,
                existingLesson._id,
                existingLesson.order,
                updateData.order,
                msg.lessonOrderAlreadyExists,
                { unitId: targetUnitId },
            );
        }

        const updatedLesson = Object.keys(updateData).length > 0
            ? await this.LessonModel.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true },
            ).exec()
            : existingLesson;

        if (movingParent) {
            await resequenceOrdersAfterDelete(this.LessonModel, { unitId: oldUnitId });
            await Promise.all([
                syncUnitLabels(this.UnitModel, this.PartModel, this.LessonModel, existingLesson.unitId),
                syncUnitLabels(this.UnitModel, this.PartModel, this.LessonModel, updateData.unitId!),
            ]);
        }

        await updatedLesson!.populate('unitId', UNIT_POPULATE_FIELDS);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.lessonUpdatedSuccess,
            lesson: this.formatLesson(updatedLesson!),
        };
    }

    /**
     * Deletes a lesson and all linked days, phases, and steps, then updates parent unit labels.
     */
    async deleteLesson(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateLessonId(id, msg);

        const lesson = await this.LessonModel.findById(id).exec();
        if (!lesson) {
            throw new NotFoundException(msg.lessonNotFound);
        }

        const unitId = lesson.unitId;
        const deletedCounts = await this.curriculumCleanupService.deleteFromLesson(lesson._id);
        await Promise.all([
            resequenceOrdersAfterDelete(this.LessonModel, { unitId }),
            syncUnitLabels(this.UnitModel, this.PartModel, this.LessonModel, unitId),
        ]);
        this.cache?.invalidateCurriculum();
        await lesson.populate('unitId', UNIT_POPULATE_FIELDS);

        return {
            message: msg.lessonDeletedSuccess,
            lesson: this.formatLesson(lesson),
            deletedCounts,
        };
    }

    /**
     * Validates that the provided lesson ObjectId is well-formed.
     */
    private validateLessonId(id: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidLessonId);
        }
    }

    /**
     * Ensures toPage is greater than or equal to fromPage.
     */
    private validatePageRange(
        fromPage: number,
        toPage: number,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (toPage < fromPage) {
            throw new BadRequestException(msg.invalidLessonPageRange);
        }
    }

    /**
     * Ensures the referenced Part exists.
     */
    private async ensurePartExists(
        partId: string,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (!isValidObjectId(partId)) {
            throw new BadRequestException(msg.invalidPartId);
        }

        const exists = await this.PartModel.exists({ _id: partId });
        if (!exists) {
            throw new NotFoundException(msg.partNotFound);
        }
    }

    /**
     * Ensures the referenced Unit exists, and optionally validates it belongs to expectedPartId.
     */
    private async ensureUnitExists(
        unitId: string,
        msg: ReturnType<typeof getMessages>,
        expectedPartId?: string,
    ) {
        if (!isValidObjectId(unitId)) {
            throw new BadRequestException(msg.invalidUnitId);
        }

        const unit = await this.UnitModel.findById(unitId)
            .select('_id partId')
            .lean()
            .exec();
        if (!unit) {
            throw new NotFoundException(msg.unitNotFound);
        }

        if (expectedPartId && unit.partId.toString() !== expectedPartId) {
            throw new BadRequestException(msg.unitNotBelongsToPart);
        }
    }

    /**
     * Ensures no duplicate Arabic or English lesson name exists within the same unit.
     */
    private async ensureUniqueNamesInUnit(
        msg: ReturnType<typeof getMessages>,
        unitId: string,
        nameAr?: string,
        nameEn?: string,
        excludeId?: string,
    ) {
        const orConditions: Array<Record<string, string>> = [];

        if (nameAr) {
            orConditions.push({ nameAr });
        }
        if (nameEn) {
            orConditions.push({ nameEn });
        }

        if (orConditions.length === 0) {
            return;
        }

        const query: Record<string, unknown> = {
            unitId,
            $or: orConditions,
        };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existing = await this.LessonModel.findOne(query).exec();
        if (existing) {
            throw new ConflictException(msg.lessonAlreadyExists);
        }
    }

    /**
     * Loads sorted Day summaries (including pattern and dayPhases) for a list of lessons in a single query.
     */
    private async attachDaysToLessons(lessons: Lesson[]) {
        if (lessons.length === 0) {
            return [];
        }

        const lessonIds = lessons.map((lesson) => lesson._id);
        const days = await this.DayModel.find({ lessonId: { $in: lessonIds } })
            .select('_id nameAr nameEn order pattern dayPhases fromPage toPage expectedTime isPublished lessonId')
            .sort({ order: 1, createdAt: 1 })
            .lean()
            .exec();

        const daysByLessonId = new Map<
            string,
            Array<{
                id: string;
                nameAr: string;
                nameEn: string;
                order: number;
                pattern: DayPattern;
                dayPhases: PhaseType[];
                fromPage: number;
                toPage: number;
                expectedTime: number;
                isPublished: boolean;
            }>
        >();

        for (const day of days) {
            const lessonKey = day.lessonId.toString();
            const list = daysByLessonId.get(lessonKey) ?? [];
            list.push({
                id: day._id.toString(),
                nameAr: day.nameAr,
                nameEn: day.nameEn,
                order: day.order ?? 1,
                pattern: day.pattern,
                dayPhases: day.dayPhases ?? [],
                fromPage: day.fromPage,
                toPage: day.toPage,
                expectedTime: day.expectedTime ?? 15,
                isPublished: day.isPublished ?? true,
            });
            daysByLessonId.set(lessonKey, list);
        }

        return lessons.map((lesson) => {
            const lessonDays = daysByLessonId.get(lesson._id.toString()) ?? [];
            const formatted = this.formatLesson(lesson);
            return {
                ...formatted,
                daysCount: lessonDays.length,
                days: lessonDays,
            };
        });
    }

    /**
     * Formats sanitized lesson response object with linked unit details when populated.
     */
    private formatLesson(lesson: Lesson) {
        const unitDoc = lesson.unitId as unknown as {
            _id?: { toString(): string };
            nameAr?: string;
            nameEn?: string;
            labelAr?: string;
            labelEn?: string;
            partId?: { toString(): string };
        };
        const isPopulated = Boolean(unitDoc && typeof unitDoc === 'object' && unitDoc.labelAr);
        const resolvedPartId = isPopulated ? unitDoc.partId?.toString() : undefined;

        return {
            id: lesson._id.toString(),
            nameAr: lesson.nameAr,
            nameEn: lesson.nameEn,
            days: lesson.days ?? 0,
            fromPage: lesson.fromPage,
            toPage: lesson.toPage,
            isPublished: lesson.isPublished ?? true,
            ...(resolvedPartId && { partId: resolvedPartId }),
            unitId: isPopulated ? unitDoc._id!.toString() : lesson.unitId.toString(),
            order: lesson.order ?? 1,
            updatedAt: (lesson as unknown as { updatedAt?: Date }).updatedAt ?? null,
            ...(isPopulated && {
                unit: {
                    id: unitDoc._id!.toString(),
                    nameAr: unitDoc.nameAr,
                    nameEn: unitDoc.nameEn,
                    labelAr: unitDoc.labelAr,
                    labelEn: unitDoc.labelEn,
                    partId: resolvedPartId,
                },
            }),
        };
    }
}