import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { Unit } from '../schemas/unit.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { Day } from '../../days/schemas/day.schema.js';
import { CreateUnitDto } from '../dtos/create-unit.dto.js';
import { UpdateUnitDto } from '../dtos/update-unit.dto.js';
import { GetUnitsQueryDto } from '../dtos/get-units-query.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    resolveOrderForCreate,
    shiftOrdersAfterDelete,
    shiftOrdersForUpdate,
} from '../../common/utils/order.util.js';
import { buildPaginationMeta, resolvePagination } from '../../common/utils/pagination.util.js';
import { buildUnitLabels } from '../../common/utils/unit-label.util.js';
import { CurriculumCleanupService } from '../../common/curriculum/curriculum-cleanup.service.js';
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from '../../common/cache/app-cache.service.js';

@Injectable()
export class UnitService {
    constructor(
        @InjectModel(Unit.name) private UnitModel: Model<Unit>,
        @InjectModel(Part.name) private PartModel: Model<Part>,
        @InjectModel(Lesson.name) private LessonModel: Model<Lesson>,
        @InjectModel(Day.name) private DayModel: Model<Day>,
        private readonly curriculumCleanupService: CurriculumCleanupService,
        @Optional() private readonly cache?: AppCacheService,
    ) { }

    /**
     * Creates a new unit linked to an existing part with auto-generated labels (starting at 0 lessons).
     */
    async createUnit(
        createUnitDto: CreateUnitDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const nameAr = createUnitDto.nameAr.trim();
        const nameEn = createUnitDto.nameEn.trim();
        const { partId } = createUnitDto;

        const part = await this.ensurePartExists(partId, msg);
        await this.ensureUniqueNamesInPart(msg, partId, nameAr, nameEn);
        const order = await resolveOrderForCreate(this.UnitModel, createUnitDto.order, {
            parentFilter: { partId },
            confirmOrder: createUnitDto.confirmOrder,
            lang,
        });

        const { labelAr, labelEn } = buildUnitLabels(part.partNameAr, part.partNameEn, 0);
        const isPublished = createUnitDto.isPublished !== undefined ? createUnitDto.isPublished : true;

        const createdUnit = await this.UnitModel.create({
            nameAr,
            nameEn,
            labelAr,
            labelEn,
            partId,
            isPublished,
            order,
        });

        await createdUnit.populate('partId', 'partNameAr partNameEn');
        this.cache?.invalidateCurriculum();

        return {
            message: msg.unitCreatedSuccess,
            unit: this.formatUnit(createdUnit),
        };
    }

    /**
     * Retrieves all units, optionally filtered by partId.
     */
    async getAllUnits(
        query: GetUnitsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const loader = async () => {
            const msg = getMessages(lang);
            const filter: Record<string, string> = {};

            if (query.partId) {
                await this.ensurePartExists(query.partId, msg);
                filter.partId = query.partId;
            }

            const pagination = resolvePagination(query);
            const dbQuery = this.UnitModel.find(filter)
                .sort({ order: 1, createdAt: 1 })
                .populate('partId', 'partNameAr partNameEn order');

            if (pagination.enabled) {
                dbQuery.skip(pagination.skip).limit(pagination.limit);
            }

            const [units, totalItems] = await Promise.all([
                dbQuery.lean().exec(),
                pagination.enabled ? this.UnitModel.countDocuments(filter).exec() : Promise.resolve(0),
            ]);

            const enrichedUnits = await this.attachLessonsToUnits(units as unknown as Unit[]);

            return {
                message: msg.unitsRetrievedSuccess,
                count: enrichedUnits.length,
                ...(pagination.enabled
                    ? { pagination: buildPaginationMeta(totalItems, pagination.page, pagination.limit) }
                    : {}),
                units: enrichedUnits,
            };
        };

        if (this.cache) {
            const cacheKey = `${CACHE_PREFIX.CURRICULUM}units:list:${lang}:${query.partId ?? 'all'}:${query.page ?? 'all'}:${query.limit ?? 'all'}`;
            return this.cache.getOrSet(cacheKey, CACHE_TTL_MS.CURRICULUM, loader);
        }

        return loader();
    }

    /**
     * Retrieves a single unit by its identifier, including its populated part and lessons with day counts.
     */
    async getUnitById(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUnitId(id, msg);

        const loader = async () => {
            const unit = await this.UnitModel.findById(id)
                .populate('partId', 'partNameAr partNameEn order')
                .lean()
                .exec();

            if (!unit) {
                throw new NotFoundException(msg.unitNotFound);
            }

            const [enrichedUnit] = await this.attachLessonsToUnits([unit as unknown as Unit]);

            return {
                message: msg.unitRetrievedSuccess,
                unit: enrichedUnit,
            };
        };

        if (this.cache) {
            return this.cache.getOrSet(
                `${CACHE_PREFIX.CURRICULUM}units:id:${lang}:${id}`,
                CACHE_TTL_MS.CURRICULUM,
                loader,
            );
        }

        return loader();
    }

    /**
     * Partially updates a unit's fields or moves it to another existing part.
     */
    async updateUnit(
        id: string,
        updateUnitDto: UpdateUnitDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUnitId(id, msg);

        const existingUnit = await this.UnitModel.findById(id).exec();
        if (!existingUnit) {
            throw new NotFoundException(msg.unitNotFound);
        }

        const targetPartId = updateUnitDto.partId ?? existingUnit.partId.toString();

        const updateData: Partial<{
            nameAr: string;
            nameEn: string;
            labelAr: string;
            labelEn: string;
            partId: string;
            isPublished: boolean;
            order: number;
        }> = {};

        if (updateUnitDto.nameAr !== undefined) {
            updateData.nameAr = updateUnitDto.nameAr.trim();
        }
        if (updateUnitDto.nameEn !== undefined) {
            updateData.nameEn = updateUnitDto.nameEn.trim();
        }
        if (updateUnitDto.partId !== undefined) {
            const targetPart = await this.ensurePartExists(targetPartId, msg);
            updateData.partId = updateUnitDto.partId;
            const lessonsCount = await this.LessonModel.countDocuments({ unitId: id }).exec();
            const labels = buildUnitLabels(targetPart.partNameAr, targetPart.partNameEn, lessonsCount);
            updateData.labelAr = labels.labelAr;
            updateData.labelEn = labels.labelEn;
        }
        if (updateUnitDto.isPublished !== undefined) {
            updateData.isPublished = updateUnitDto.isPublished;
        }
        if (updateUnitDto.order !== undefined) {
            updateData.order = updateUnitDto.order;
        }

        if (
            updateData.nameAr !== undefined ||
            updateData.nameEn !== undefined ||
            updateData.partId !== undefined
        ) {
            await this.ensureUniqueNamesInPart(
                msg,
                targetPartId,
                updateData.nameAr ?? existingUnit.nameAr,
                updateData.nameEn ?? existingUnit.nameEn,
                id,
            );
        }

        const oldPartId = existingUnit.partId.toString();
        const movingParent = targetPartId !== oldPartId;

        if (movingParent) {
            updateData.order = await resolveOrderForCreate(
                this.UnitModel,
                updateUnitDto.order,
                {
                    parentFilter: { partId: targetPartId },
                    confirmOrder: updateUnitDto.confirmOrder,
                    lang,
                },
            );
        } else if (updateData.order !== undefined && updateData.order !== existingUnit.order) {
            await shiftOrdersForUpdate(
                this.UnitModel,
                existingUnit._id,
                existingUnit.order,
                updateData.order,
                {
                    parentFilter: { partId: targetPartId },
                    confirmOrder: updateUnitDto.confirmOrder,
                    lang,
                },
            );
        }

        const updatedUnit = Object.keys(updateData).length > 0
            ? await this.UnitModel.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true },
            )
                .populate('partId', 'partNameAr partNameEn')
                .exec()
            : await existingUnit.populate('partId', 'partNameAr partNameEn');

        if (movingParent) {
            await shiftOrdersAfterDelete(this.UnitModel, existingUnit.order, { partId: oldPartId });
        }

        this.cache?.invalidateCurriculum();

        return {
            message: msg.unitUpdatedSuccess,
            unit: this.formatUnit(updatedUnit!),
        };
    }

    /**
     * Deletes a unit and all linked lessons, days, phases, and steps.
     */
    async deleteUnit(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateUnitId(id, msg);

        const unit = await this.UnitModel.findById(id)
            .populate('partId', 'partNameAr partNameEn')
            .exec();

        if (!unit) {
            throw new NotFoundException(msg.unitNotFound);
        }

        const partId = (unit.partId as unknown as { _id?: unknown })?._id ?? unit.partId;
        const deletedCounts = await this.curriculumCleanupService.deleteFromUnit(unit._id);
        await shiftOrdersAfterDelete(this.UnitModel, unit.order, { partId });
        this.cache?.invalidateCurriculum();

        return {
            message: msg.unitDeletedSuccess,
            unit: this.formatUnit(unit),
            deletedCounts,
        };
    }

    /**
     * Validates that the provided unit ObjectId is well-formed.
     */
    private validateUnitId(id: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidUnitId);
        }
    }

    /**
     * Ensures the referenced Part exists and returns its names for label generation.
     */
    private async ensurePartExists(
        partId: string,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (!isValidObjectId(partId)) {
            throw new BadRequestException(msg.invalidPartId);
        }

        const part = await this.PartModel.findById(partId)
            .select('partNameAr partNameEn')
            .lean()
            .exec();
        if (!part) {
            throw new NotFoundException(msg.partNotFound);
        }

        return part;
    }

    /**
     * Ensures no duplicate Arabic or English unit name exists within the same part.
     */
    private async ensureUniqueNamesInPart(
        msg: ReturnType<typeof getMessages>,
        partId: string,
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
            partId,
            $or: orConditions,
        };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existing = await this.UnitModel.findOne(query).exec();
        if (existing) {
            throw new ConflictException(msg.unitAlreadyExists);
        }
    }

    /**
     * Loads lessons and their actual day counts for a list of units in two batched queries (no N+1).
     */
    private async attachLessonsToUnits(units: Unit[]) {
        if (units.length === 0) {
            return [];
        }

        const unitIds = units.map((unit) => unit._id);
        const lessons = await this.LessonModel.find({ unitId: { $in: unitIds } })
            .select('_id nameAr nameEn order unitId')
            .sort({ order: 1, createdAt: 1 })
            .lean()
            .exec();

        const daysCountByLessonId = new Map<string, number>();
        if (lessons.length > 0) {
            const lessonIds = lessons.map((lesson) => lesson._id);
            const dayCounts = await this.DayModel.aggregate<{ _id: Types.ObjectId; count: number }>([
                { $match: { lessonId: { $in: lessonIds } } },
                { $group: { _id: '$lessonId', count: { $sum: 1 } } },
            ]).exec();

            for (const entry of dayCounts) {
                daysCountByLessonId.set(entry._id.toString(), entry.count);
            }
        }

        const lessonsByUnitId = new Map<
            string,
            Array<{
                id: string;
                nameAr: string;
                nameEn: string;
                order: number;
                daysCount: number;
            }>
        >();

        for (const lesson of lessons) {
            const unitKey = lesson.unitId.toString();
            const list = lessonsByUnitId.get(unitKey) ?? [];
            list.push({
                id: lesson._id.toString(),
                nameAr: lesson.nameAr,
                nameEn: lesson.nameEn,
                order: lesson.order ?? 1,
                daysCount: daysCountByLessonId.get(lesson._id.toString()) ?? 0,
            });
            lessonsByUnitId.set(unitKey, list);
        }

        return units.map((unit) =>
            this.formatUnitWithLessons(unit, lessonsByUnitId.get(unit._id.toString()) ?? []),
        );
    }

    /**
     * Formats a unit for GET responses with populated partId object and nested lessons with daysCount.
     */
    private formatUnitWithLessons(
        unit: Unit,
        lessons: Array<{
            id: string;
            nameAr: string;
            nameEn: string;
            order: number;
            daysCount: number;
        }>,
    ) {
        const partDoc = unit.partId as unknown as {
            _id?: { toString(): string };
            partNameAr?: string;
            partNameEn?: string;
            order?: number;
        };
        const isPopulated = Boolean(partDoc && typeof partDoc === 'object' && partDoc.partNameAr);

        return {
            id: unit._id.toString(),
            nameAr: unit.nameAr,
            nameEn: unit.nameEn,
            labelAr: unit.labelAr,
            labelEn: unit.labelEn,
            isPublished: unit.isPublished ?? true,
            order: unit.order ?? 1,
            partId: isPopulated
                ? {
                    id: partDoc._id!.toString(),
                    partNameAr: partDoc.partNameAr,
                    partNameEn: partDoc.partNameEn,
                    order: partDoc.order ?? 1,
                }
                : unit.partId.toString(),
            lessonsCount: lessons.length,
            lessons,
        };
    }

    /**
     * Formats sanitized unit response object with linked part details when populated.
     */
    private formatUnit(unit: Unit) {
        const partDoc = unit.partId as unknown as {
            _id?: { toString(): string };
            partNameAr?: string;
            partNameEn?: string;
        };
        const isPopulated = Boolean(partDoc && typeof partDoc === 'object' && partDoc.partNameAr);

        return {
            id: unit._id.toString(),
            nameAr: unit.nameAr,
            nameEn: unit.nameEn,
            labelAr: unit.labelAr,
            labelEn: unit.labelEn,
            partId: isPopulated ? partDoc._id!.toString() : unit.partId.toString(),
            isPublished: unit.isPublished ?? true,
            order: unit.order ?? 1,
            ...(isPopulated && {
                part: {
                    id: partDoc._id!.toString(),
                    partNameAr: partDoc.partNameAr,
                    partNameEn: partDoc.partNameEn,
                },
            })
        };
    }
}