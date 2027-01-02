import path from 'node:path';
import {
    BadRequestException,
    ConflictException,
    Injectable,
    NotFoundException,
    Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { Day } from '../schemas/day.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { Part } from '../../parts/schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Step } from '../../steps/schemas/step.schema.js';
import { CreateDayDto } from '../dtos/create-day.dto.js';
import { UpdateDayDto } from '../dtos/update-day.dto.js';
import { GetDaysQueryDto } from '../dtos/get-days-query.dto.js';
import { GetDayContentQueryDto } from '../dtos/get-day-content-query.dto.js';
import { CreateDayContentDto } from '../dtos/create-day-content.dto.js';
import { CreateDayPhaseContentDto } from '../dtos/create-day-phase-content.dto.js';
import { UpdateDayContentDto } from '../dtos/update-day-content.dto.js';
import { UpdateDayPhaseContentDto } from '../dtos/update-day-phase-content.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    resequenceOrdersAfterDelete,
    resolveOrderForCreate,
    resolveOrderForUpdate,
} from '../../common/utils/order.util.js';
import { buildPaginationMeta, resolvePagination } from '../../common/utils/pagination.util.js';
import { CurriculumCleanupService } from '../../common/curriculum/curriculum-cleanup.service.js';
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from '../../common/cache/app-cache.service.js';
import {
    R2StorageService,
    type UploadedAudioFile,
    type UploadedAudioMetadata,
} from '../../storage/services/r2-storage.service.js';
import { AudioFolder } from '../../storage/enums/storage-folder.enum.js';
import {
    DAY_PATTERN_BLOCK_LAYOUTS,
    DAY_PATTERN_LAYOUTS,
    DayPattern,
    PART_ORDER_PATTERNS,
    getAllowedBlockLayoutsForPattern,
    getAllowedLayoutsForPattern,
} from '../enums/day-pattern.enum.js';
import { PhaseType } from '../enums/phase-type.enum.js';
import {
    DAY_PATTERN_DEFAULT_PHASES,
    DAY_PATTERN_TEMPLATES,
    type PatternStepTemplate,
    getPatternStepPreviewImageUrl,
} from '../patterns/day-pattern.templates.js';
import { StepLayoutType } from '../../steps/enums/step.enum.js';
import { getEmptyLayoutData } from '../../steps/layouts/step-layout.defaults.js';
import { stepLayoutSamples } from '../../steps/layouts/step-layout.samples.js';
import { validateStepLayoutData } from '../../steps/layouts/step-layout.validator.js';

const LESSON_POPULATE_FIELDS = 'nameAr nameEn days unitId';

const DAY_LESSON_POPULATE = {
    path: 'lessonId',
    select: 'nameAr nameEn days order unitId',
    populate: {
        path: 'unitId',
        select: 'nameAr nameEn order partId',
        populate: {
            path: 'partId',
            select: 'partNameAr partNameEn order',
        },
    },
};

@Injectable()
export class DayService {
    constructor(
        @InjectModel(Day.name) private DayModel: Model<Day>,
        @InjectModel(Lesson.name) private LessonModel: Model<Lesson>,
        @InjectModel(Step.name) private StepModel: Model<Step>,
        private readonly curriculumCleanupService: CurriculumCleanupService,
        @Optional() private readonly r2StorageService?: R2StorageService,
        @Optional() private readonly cache?: AppCacheService,
        @Optional() @InjectModel(Part.name) private PartModel?: Model<Part>,
        @Optional() @InjectModel(Unit.name) private UnitModel?: Model<Unit>,
    ) { }

    /**
     * Creates a new day linked to an existing lesson.
     */
    async createDay(
        createDayDto: CreateDayDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const nameAr = createDayDto.nameAr.trim();
        const nameEn = createDayDto.nameEn.trim();
        const hintAr = createDayDto.hintAr.trim();
        const hintEn = createDayDto.hintEn.trim();
        const headerTextAr = createDayDto.headerTextAr.trim();
        const headerTextEn = createDayDto.headerTextEn.trim();
        const purposeAr = createDayDto.purposeAr.trim();
        const purposeEn = createDayDto.purposeEn.trim();
        const { fromPage, toPage, pattern, dayPhases, lessonId } = createDayDto;
        const expectedTime = createDayDto.expectedTime ?? 15;
        const isPublished = createDayDto.isPublished ?? true;

        this.validatePageRange(fromPage, toPage, msg);
        await this.ensureLessonExists(lessonId, msg);
        await this.ensureUniqueNamesInLesson(msg, lessonId, nameAr, nameEn);
        const order = await resolveOrderForCreate(
            this.DayModel,
            createDayDto.order,
            msg.dayOrderAlreadyExists,
            { lessonId },
        );

        const createdDay = await this.DayModel.create({
            nameAr,
            nameEn,
            hintAr,
            hintEn,
            headerTextAr,
            headerTextEn,
            purposeAr,
            purposeEn,
            fromPage,
            toPage,
            pattern,
            dayPhases,
            expectedTime,
            isPublished,
            lessonId,
            order,
        });

        await this.syncLessonDaysCount(lessonId);
        await createdDay.populate('lessonId', LESSON_POPULATE_FIELDS);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.dayCreatedSuccess,
            day: this.formatDay(createdDay),
        };
    }

    /**
     * Returns day patterns, their allowed top-level and inner BLOCKS layouts,
     * and sample data for each layout.
     * When `partId` is provided, filters patterns by the Part's order in the database:
     * - Part 2 (`order: 2`): PATTERN_1 through PATTERN_7
     * - Part 3 (`order: 3`): PATTERN_8 through PATTERN_16
     * - Other parts: empty list
     */
    async getDayPatterns(
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        partId?: string,
    ) {
        const msg = getMessages(lang);
        let selectedPatterns: readonly DayPattern[] = Object.values(DayPattern);
        let partSummary:
            | {
                  id: string;
                  partNameAr: string;
                  partNameEn: string;
                  color: string | null;
                  order: number;
              }
            | undefined;

        if (partId) {
            if (!isValidObjectId(partId)) {
                throw new BadRequestException(msg.invalidPartId);
            }

            const part = this.PartModel
                ? await this.PartModel.findById(partId)
                      .select('partNameAr partNameEn color order')
                      .lean()
                      .exec()
                : null;

            if (!part) {
                throw new NotFoundException(msg.partNotFound);
            }

            partSummary = {
                id: part._id.toString(),
                partNameAr: part.partNameAr,
                partNameEn: part.partNameEn,
                color: part.color ?? null,
                order: part.order,
            };
            selectedPatterns = PART_ORDER_PATTERNS[part.order] ?? [];
        }

        const patterns = selectedPatterns.map((pattern) => {
            const allowedLayouts = DAY_PATTERN_LAYOUTS[pattern];
            const allowedBlockLayouts = DAY_PATTERN_BLOCK_LAYOUTS[pattern];
            return {
                pattern,
                defaultPhases: DAY_PATTERN_DEFAULT_PHASES[pattern] ?? [],
                allowedLayouts,
                allowedBlockLayouts,
                layouts: allowedLayouts.map((layoutType) => ({
                    layoutType,
                    sampleData: stepLayoutSamples[layoutType],
                })),
                blockLayouts: allowedBlockLayouts.map((layoutType) => ({
                    layoutType,
                    sampleData: stepLayoutSamples[layoutType],
                })),
            };
        });

        return {
            message: msg.dayPatternsRetrievedSuccess,
            ...(partSummary ? { part: partSummary } : {}),
            count: patterns.length,
            patterns,
        };
    }

    /**
     * Bulk-creates the ordered content steps for an existing day after validating
     * every step's phaseType, pattern layouts, block data, and unique order.
     */
    async createDayContent(
        dayId: string,
        createDayContentDto: CreateDayContentDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        files: UploadedAudioFile[] = [],
    ) {
        const msg = getMessages(lang);
        this.validateDayId(dayId, msg);

        const day = await this.DayModel.findById(dayId).lean().exec();
        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const allowedLayouts = getAllowedLayoutsForPattern(day.pattern);

        const existingSteps = await this.StepModel.find({ dayId: day._id })
            .select('_id order')
            .lean<Array<{ _id: Types.ObjectId; order: number }>>()
            .exec();

        // Simulate dynamic order resolution across existing DB steps + incoming batch (fail-fast before uploads/writes)
        const virtualExisting = existingSteps.map((s) => ({
            _id: s._id,
            originalOrder: s.order,
            order: s.order,
        }));

        const docsToInsert: Array<{
            dayId: unknown;
            phaseType: PhaseType;
            layoutType: StepLayoutType;
            data: Record<string, unknown>;
            order: number;
            tabNameAr?: string;
            tabNameEn?: string;
        }> = [];

        for (let i = 0; i < createDayContentDto.steps.length; i++) {
            const item = createDayContentDto.steps[i];
            const layoutType = item.layoutType ?? StepLayoutType.BLOCKS;

            if (Array.isArray(day.dayPhases) && day.dayPhases.length > 0 && !day.dayPhases.includes(item.phaseType)) {
                throw new BadRequestException(`steps[${i}]: ${msg.phaseNotEnabledForDay}`);
            }

            if (!allowedLayouts.includes(layoutType)) {
                throw new BadRequestException(
                    `steps[${i}]: ${msg.layoutNotAllowedForDayPattern} (${day.pattern} allows: ${allowedLayouts.join(', ')})`,
                );
            }

            const layoutValidation = validateStepLayoutData(layoutType, item.data);
            if (!layoutValidation.valid) {
                throw new BadRequestException(`steps[${i}]: ${layoutValidation.message ?? msg.invalidStepData}`);
            }

            const occupied = new Set<number>([
                ...virtualExisting.map((s) => s.order),
                ...docsToInsert.map((d) => d.order),
            ]);
            const expectedOrder = occupied.size > 0 ? Math.max(...occupied) + 1 : 1;

            let resolvedOrder: number;
            if (item.order === undefined) {
                resolvedOrder = expectedOrder;
            } else if (occupied.has(item.order)) {
                throw new ConflictException(msg.stepOrderAlreadyExists);
            } else {
                resolvedOrder = item.order;
            }

            docsToInsert.push({
                dayId: day._id,
                phaseType: item.phaseType,
                layoutType,
                data: item.data,
                order: resolvedOrder,
                ...(item.tabNameAr?.trim() && { tabNameAr: item.tabNameAr.trim() }),
                ...(item.tabNameEn?.trim() && { tabNameEn: item.tabNameEn.trim() }),
            });
        }

        const uploadedKeys = await this.resolveAudioPlaceholdersForSteps(docsToInsert, files, lang);
        for (const doc of docsToInsert) {
            doc.data = this.ensureAudioMetadata(doc.data) as Record<string, unknown>;
        }

        // Shift any existing DB steps that moved up (descending by originalOrder to avoid unique index collisions)
        const shiftedExisting = virtualExisting
            .filter((s) => s.order !== s.originalOrder)
            .sort((a, b) => b.originalOrder - a.originalOrder);

        let createdSteps: any[];
        try {
            if (shiftedExisting.length > 0) {
                await this.StepModel.bulkWrite(
                    shiftedExisting.map((s) => ({
                        updateOne: {
                            filter: { _id: s._id },
                            update: { $set: { order: s.order } },
                        },
                    })),
                    { ordered: true },
                );
            }
            createdSteps = await this.StepModel.insertMany(docsToInsert);
            this.cache?.invalidateCurriculum();
        } catch (err) {
            await this.rollbackUploadedAudioKeys(uploadedKeys, lang);
            throw err;
        }

        return {
            message: msg.dayContentCreatedSuccess,
            dayId: day._id.toString(),
            count: createdSteps.length,
            steps: createdSteps.map((step) => ({
                id: String(step._id),
                phaseType: step.phaseType,
                ...(step.tabNameAr ? { tabNameAr: step.tabNameAr } : {}),
                ...(step.tabNameEn ? { tabNameEn: step.tabNameEn } : {}),
                layoutType: step.layoutType,
                order: step.order,
                data: step.data,
            })),
        };
    }

    /**
     * Staged day content creation: appends steps for a single phase of a day,
     * marks the day as draft (`isPublished: false`), and returns accumulation progress.
     */
    async createDayPhaseContent(
        dayId: string,
        phaseType: PhaseType,
        dto: CreateDayPhaseContentDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        files: UploadedAudioFile[] = [],
    ) {
        if (!Object.values(PhaseType).includes(phaseType)) {
            throw new BadRequestException(
                lang === AppLanguage.AR
                    ? 'نوع المرحلة يجب أن يكون LEARNING أو EXAMPLES أو TRAINING.'
                    : 'phaseType must be LEARNING, EXAMPLES, or TRAINING.',
            );
        }

        const mappedDto: CreateDayContentDto = {
            steps: dto.steps.map((s) => ({
                phaseType,
                layoutType: s.layoutType,
                tabNameAr: s.tabNameAr,
                tabNameEn: s.tabNameEn,
                order: s.order,
                data: s.data,
            })),
        };

        const result = await this.createDayContent(dayId, mappedDto, lang, files);

        const [day, allDaySteps] = await Promise.all([
            this.DayModel.findByIdAndUpdate(
                dayId,
                { $set: { isPublished: false } },
                { new: true },
            )
                .select('dayPhases isPublished')
                .lean()
                .exec(),
            this.StepModel.find({ dayId: new Types.ObjectId(dayId) })
                .select('phaseType')
                .lean()
                .exec(),
        ]);
        this.cache?.invalidateCurriculum();

        const savedPhasesSet = new Set(allDaySteps.map((s) => s.phaseType as PhaseType));
        const configuredPhases = (day?.dayPhases ?? []) as PhaseType[];
        const savedPhases = configuredPhases.filter((p) => savedPhasesSet.has(p));
        const remainingPhases = configuredPhases.filter((p) => !savedPhasesSet.has(p));

        return {
            message: result.message,
            dayId: result.dayId,
            phaseType,
            isPublished: false,
            count: result.count,
            totalDaySteps: allDaySteps.length,
            savedPhases,
            remainingPhases,
            steps: result.steps,
        };
    }

    /**
     * Publishes a day's content (`isPublished: true`) after ensuring at least one step exists.
     */
    async publishDayContent(
        dayId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateDayId(dayId, msg);

        const day = await this.DayModel.findById(dayId)
            .select('dayPhases isPublished')
            .lean()
            .exec();
        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const totalSteps = await this.StepModel.countDocuments({ dayId: day._id }).exec();
        if (totalSteps === 0) {
            throw new BadRequestException(
                lang === AppLanguage.AR
                    ? 'لا يمكن نشر محتوى اليوم قبل إضافة خطوة واحدة على الأقل.'
                    : 'Cannot publish day content before adding at least one step.',
            );
        }

        await this.DayModel.updateOne({ _id: day._id }, { $set: { isPublished: true } }).exec();
        this.cache?.invalidateCurriculum();

        const allDaySteps = await this.StepModel.find({ dayId: day._id })
            .select('phaseType')
            .lean()
            .exec();
        const savedPhasesSet = new Set(allDaySteps.map((s) => s.phaseType as PhaseType));
        const configuredPhases = (day.dayPhases ?? []) as PhaseType[];
        const savedPhases = configuredPhases.filter((p) => savedPhasesSet.has(p));

        return {
            message:
                lang === AppLanguage.AR
                    ? 'تم نشر محتوى اليوم بنجاح.'
                    : 'Day content published successfully.',
            dayId: day._id.toString(),
            isPublished: true,
            totalSteps,
            savedPhases,
        };
    }

    /**
     * Whole-day bulk update/sync for an existing day's content:
     * - Validates all incoming steps up front before modifying the database.
     * - Resolves any `file:<fieldName>` audio placeholders by uploading attached files to R2.
     * - Updates existing steps matching `id` in-place (preserving their server IDs).
     * - Inserts new steps without `id`.
     * - Deletes previously saved steps omitted from `steps` (with UserProgress cleanup).
     * - Handles order swaps safely without triggering unique-index collisions.
     */
    async updateDayContent(
        dayId: string,
        updateDayContentDto: UpdateDayContentDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        files: UploadedAudioFile[] = [],
    ) {
        const msg = getMessages(lang);
        this.validateDayId(dayId, msg);

        const day = await this.DayModel.findById(dayId).lean().exec();
        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const allowedLayouts = getAllowedLayoutsForPattern(day.pattern);

        const existingSteps = await this.StepModel.find({ dayId: day._id })
            .select('_id order')
            .lean()
            .exec();
        const existingIdSet = new Set(existingSteps.map((s) => s._id.toString()));

        const seenIds = new Set<string>();
        const plannedSteps: Array<{
            id?: string;
            phaseType: PhaseType;
            layoutType: StepLayoutType;
            data: Record<string, unknown>;
            order: number;
            tabNameAr?: string;
            tabNameEn?: string;
        }> = [];

        for (let i = 0; i < updateDayContentDto.steps.length; i++) {
            const item = updateDayContentDto.steps[i];
            const layoutType = item.layoutType ?? StepLayoutType.BLOCKS;

            if (Array.isArray(day.dayPhases) && day.dayPhases.length > 0 && !day.dayPhases.includes(item.phaseType)) {
                throw new BadRequestException(`steps[${i}]: ${msg.phaseNotEnabledForDay}`);
            }

            if (!allowedLayouts.includes(layoutType)) {
                throw new BadRequestException(
                    `steps[${i}]: ${msg.layoutNotAllowedForDayPattern} (${day.pattern} allows: ${allowedLayouts.join(', ')})`,
                );
            }

            const layoutValidation = validateStepLayoutData(layoutType, item.data);
            if (!layoutValidation.valid) {
                throw new BadRequestException(`steps[${i}]: ${layoutValidation.message ?? msg.invalidStepData}`);
            }

            if (item.id) {
                if (!existingIdSet.has(item.id)) {
                    throw new BadRequestException(`steps[${i}].id (${item.id}): ${msg.stepNotFound}`);
                }
                if (seenIds.has(item.id)) {
                    throw new BadRequestException(`steps[${i}].id (${item.id}): Duplicate step id in payload.`);
                }
                seenIds.add(item.id);
            }

            const occupied = new Set<number>(plannedSteps.map((p) => p.order));
            const expectedOrder = occupied.size > 0 ? Math.max(...occupied) + 1 : 1;

            let resolvedOrder: number;
            if (item.order === undefined) {
                resolvedOrder = expectedOrder;
            } else if (occupied.has(item.order)) {
                throw new ConflictException(msg.stepOrderAlreadyExists);
            } else {
                resolvedOrder = item.order;
            }

            plannedSteps.push({
                id: item.id,
                phaseType: item.phaseType,
                layoutType,
                data: item.data,
                order: resolvedOrder,
                tabNameAr: item.tabNameAr?.trim() || undefined,
                tabNameEn: item.tabNameEn?.trim() || undefined,
            });
        }

        const toUpdate = plannedSteps
            .filter((p): p is typeof p & { id: string } => Boolean(p.id))
            .map((p) => ({
                id: p.id,
                phaseType: p.phaseType,
                layoutType: p.layoutType,
                data: p.data,
                order: p.order,
                tabNameAr: p.tabNameAr,
                tabNameEn: p.tabNameEn,
            }));

        const toInsert = plannedSteps
            .filter((p) => !p.id)
            .map((p) => ({
                dayId: day._id,
                phaseType: p.phaseType,
                layoutType: p.layoutType,
                data: p.data,
                order: p.order,
                ...(p.tabNameAr ? { tabNameAr: p.tabNameAr } : {}),
                ...(p.tabNameEn ? { tabNameEn: p.tabNameEn } : {}),
            }));

        const uploadedKeys = await this.resolveAudioPlaceholdersForSteps([...toUpdate, ...toInsert], files, lang);
        for (const doc of [...toUpdate, ...toInsert]) {
            doc.data = this.ensureAudioMetadata(doc.data) as Record<string, unknown>;
        }

        try {
            // 1. Delete steps omitted from the payload (batched UserProgress cleanup)
            const idsToDelete = existingSteps
                .filter((s) => !seenIds.has(s._id.toString()))
                .map((s) => new Types.ObjectId(s._id.toString()));

            if (idsToDelete.length > 0) {
                if (typeof this.curriculumCleanupService.deleteFromSteps === 'function') {
                    await this.curriculumCleanupService.deleteFromSteps(idsToDelete);
                } else {
                    for (const stepObjId of idsToDelete) {
                        await this.curriculumCleanupService.deleteFromStep(stepObjId);
                    }
                }
            }

            // 2. Temporarily offset orders of steps being updated to avoid { dayId, order } unique collisions during reorders
            if (toUpdate.length > 0) {
                const ORDER_TEMP_OFFSET = 100000;
                await this.StepModel.bulkWrite(
                    toUpdate.map((s, idx) => ({
                        updateOne: {
                            filter: { _id: new Types.ObjectId(s.id), dayId: day._id },
                            update: { $set: { order: ORDER_TEMP_OFFSET + idx + 1 } },
                        },
                    })),
                );

                await this.StepModel.bulkWrite(
                    toUpdate.map((s) => {
                        const $set: Record<string, unknown> = {
                            phaseType: s.phaseType,
                            layoutType: s.layoutType,
                            data: s.data,
                            order: s.order,
                        };
                        const $unset: Record<string, 1> = {};
                        if (s.tabNameAr) {
                            $set.tabNameAr = s.tabNameAr;
                        } else {
                            $unset.tabNameAr = 1;
                        }
                        if (s.tabNameEn) {
                            $set.tabNameEn = s.tabNameEn;
                        } else {
                            $unset.tabNameEn = 1;
                        }
                        return {
                            updateOne: {
                                filter: { _id: new Types.ObjectId(s.id), dayId: day._id },
                                update: Object.keys($unset).length > 0 ? { $set, $unset } : { $set },
                            },
                        };
                    }),
                );
            }

            // 3. Insert newly added steps
            if (toInsert.length > 0) {
                await this.StepModel.insertMany(toInsert);
            }

            // 4. Return authoritative ordered steps from DB
            this.cache?.invalidateCurriculum();
            const finalSteps = await this.StepModel.find({ dayId: day._id })
                .sort({ order: 1, createdAt: 1 })
                .lean()
                .exec();

            return {
                message: msg.dayContentUpdatedSuccess,
                dayId: day._id.toString(),
                count: finalSteps.length,
                deletedCount: idsToDelete.length,
                steps: finalSteps.map((step) => ({
                    id: String(step._id),
                    phaseType: step.phaseType,
                    ...(step.tabNameAr ? { tabNameAr: step.tabNameAr } : {}),
                    ...(step.tabNameEn ? { tabNameEn: step.tabNameEn } : {}),
                    layoutType: step.layoutType,
                    order: step.order,
                    data: step.data,
                })),
            };
        } catch (err) {
            await this.rollbackUploadedAudioKeys(uploadedKeys, lang);
            throw err;
        }
    }

    /**
     * Phase-scoped bulk update/sync for a single phase of an existing day's content:
     * - Operates only on steps belonging to `(dayId, phaseType)`; preserves all other phases.
     * - Updates matching `id`s in-place, inserts steps without `id`, deletes omitted steps of this phase.
     * - Supports dynamic ordering (auto-increment on omit, uniqueness check on explicit order, resequence on delete),
     *   delete compaction, inline R2 audio uploads (`file:<fieldName>`), and `audio` metadata normalization.
     * - Never modifies `day.isPublished`.
     */
    async updateDayPhaseContent(
        dayId: string,
        phaseType: PhaseType,
        dto: UpdateDayPhaseContentDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        files: UploadedAudioFile[] = [],
    ) {
        const msg = getMessages(lang);
        this.validateDayId(dayId, msg);

        if (!Object.values(PhaseType).includes(phaseType)) {
            throw new BadRequestException(
                lang === AppLanguage.AR
                    ? 'نوع المرحلة يجب أن يكون LEARNING أو EXAMPLES أو TRAINING.'
                    : 'phaseType must be LEARNING, EXAMPLES, or TRAINING.',
            );
        }

        const day = await this.DayModel.findById(dayId).lean().exec();
        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        if (Array.isArray(day.dayPhases) && day.dayPhases.length > 0 && !day.dayPhases.includes(phaseType)) {
            throw new BadRequestException(msg.phaseNotEnabledForDay);
        }

        const allowedLayouts = getAllowedLayoutsForPattern(day.pattern);

        const allExistingSteps = await this.StepModel.find({ dayId: day._id })
            .select('_id phaseType order')
            .lean<Array<{ _id: Types.ObjectId; phaseType: PhaseType; order: number }>>()
            .exec();

        const phaseExistingSteps = allExistingSteps.filter((s) => s.phaseType === phaseType);
        const otherExistingSteps = allExistingSteps.filter((s) => s.phaseType !== phaseType);

        const phaseExistingIdSet = new Set(phaseExistingSteps.map((s) => s._id.toString()));
        const virtualOthers = otherExistingSteps.map((s) => ({
            _id: s._id,
            originalOrder: s.order,
            order: s.order,
        }));

        const seenIds = new Set<string>();
        const plannedPhaseSteps: Array<{
            id?: string;
            layoutType: StepLayoutType;
            data: Record<string, unknown>;
            order: number;
            tabNameAr?: string;
            tabNameEn?: string;
        }> = [];

        for (let i = 0; i < dto.steps.length; i++) {
            const item = dto.steps[i];
            const layoutType = item.layoutType ?? StepLayoutType.BLOCKS;

            if (!allowedLayouts.includes(layoutType)) {
                throw new BadRequestException(
                    `steps[${i}]: ${msg.layoutNotAllowedForDayPattern} (${day.pattern} allows: ${allowedLayouts.join(', ')})`,
                );
            }

            const layoutValidation = validateStepLayoutData(layoutType, item.data);
            if (!layoutValidation.valid) {
                throw new BadRequestException(`steps[${i}]: ${layoutValidation.message ?? msg.invalidStepData}`);
            }

            if (item.id) {
                if (!phaseExistingIdSet.has(item.id)) {
                    throw new BadRequestException(`steps[${i}].id (${item.id}): ${msg.stepNotFound}`);
                }
                if (seenIds.has(item.id)) {
                    throw new BadRequestException(`steps[${i}].id (${item.id}): Duplicate step id in payload.`);
                }
                seenIds.add(item.id);
            }

            const occupied = new Set<number>([
                ...virtualOthers.map((s) => s.order),
                ...plannedPhaseSteps.map((p) => p.order),
            ]);
            const expectedOrder = occupied.size > 0 ? Math.max(...occupied) + 1 : 1;

            let resolvedOrder: number;
            if (item.order === undefined) {
                resolvedOrder = expectedOrder;
            } else if (occupied.has(item.order)) {
                throw new ConflictException(msg.stepOrderAlreadyExists);
            } else {
                resolvedOrder = item.order;
            }

            plannedPhaseSteps.push({
                id: item.id,
                layoutType,
                data: item.data,
                order: resolvedOrder,
                tabNameAr: item.tabNameAr?.trim() || undefined,
                tabNameEn: item.tabNameEn?.trim() || undefined,
            });
        }

        const toUpdate = plannedPhaseSteps
            .filter((p): p is typeof p & { id: string } => Boolean(p.id))
            .map((p) => ({
                id: p.id,
                phaseType,
                layoutType: p.layoutType,
                data: p.data,
                order: p.order,
                tabNameAr: p.tabNameAr,
                tabNameEn: p.tabNameEn,
            }));

        const toInsert = plannedPhaseSteps
            .filter((p) => !p.id)
            .map((p) => ({
                dayId: day._id,
                phaseType,
                layoutType: p.layoutType,
                data: p.data,
                order: p.order,
                ...(p.tabNameAr ? { tabNameAr: p.tabNameAr } : {}),
                ...(p.tabNameEn ? { tabNameEn: p.tabNameEn } : {}),
            }));

        const uploadedKeys = await this.resolveAudioPlaceholdersForSteps([...toUpdate, ...toInsert], files, lang);
        for (const doc of [...toUpdate, ...toInsert]) {
            doc.data = this.ensureAudioMetadata(doc.data) as Record<string, unknown>;
        }

        const omittedPhaseSteps = phaseExistingSteps.filter((s) => !seenIds.has(s._id.toString()));
        const shiftedOthers = virtualOthers.filter((s) => s.order !== s.originalOrder);

        try {
            // 1. Delete omitted steps from THIS phase (batched UserProgress cleanup)
            if (omittedPhaseSteps.length > 0) {
                const omittedIds = omittedPhaseSteps.map((o) => o._id);
                if (typeof this.curriculumCleanupService.deleteFromSteps === 'function') {
                    await this.curriculumCleanupService.deleteFromSteps(omittedIds);
                } else {
                    for (const omitted of omittedPhaseSteps) {
                        await this.curriculumCleanupService.deleteFromStep(omitted._id);
                    }
                }
            }

            // 2. Temporarily offset all modified docs (updated phase steps + shifted other-phase steps) to prevent unique index collisions
            const ORDER_TEMP_OFFSET = 1_000_000;
            const tempOffsetOps = [
                ...toUpdate.map((s, idx) => ({
                    updateOne: {
                        filter: { _id: new Types.ObjectId(s.id), dayId: day._id },
                        update: { $set: { order: ORDER_TEMP_OFFSET + idx + 1 } },
                    },
                })),
                ...shiftedOthers.map((s, idx) => ({
                    updateOne: {
                        filter: { _id: s._id, dayId: day._id },
                        update: { $set: { order: ORDER_TEMP_OFFSET + toUpdate.length + idx + 1 } },
                    },
                })),
            ];

            if (tempOffsetOps.length > 0) {
                await this.StepModel.bulkWrite(tempOffsetOps, { ordered: true });
            }

            // 3. Apply final orders to shifted other-phase steps and updated phase steps
            const finalUpdateOps = [
                ...shiftedOthers.map((s) => ({
                    updateOne: {
                        filter: { _id: s._id, dayId: day._id },
                        update: { $set: { order: s.order } },
                    },
                })),
                ...toUpdate.map((s) => {
                    const $set: Record<string, unknown> = {
                        phaseType: s.phaseType,
                        layoutType: s.layoutType,
                        data: s.data,
                        order: s.order,
                    };
                    const $unset: Record<string, 1> = {};
                    if (s.tabNameAr) {
                        $set.tabNameAr = s.tabNameAr;
                    } else {
                        $unset.tabNameAr = 1;
                    }
                    if (s.tabNameEn) {
                        $set.tabNameEn = s.tabNameEn;
                    } else {
                        $unset.tabNameEn = 1;
                    }
                    return {
                        updateOne: {
                            filter: { _id: new Types.ObjectId(s.id), dayId: day._id },
                            update: Object.keys($unset).length > 0 ? { $set, $unset } : { $set },
                        },
                    };
                }),
            ];

            if (finalUpdateOps.length > 0) {
                await this.StepModel.bulkWrite(finalUpdateOps, { ordered: true });
            }

            // 4. Insert newly added steps for this phase
            if (toInsert.length > 0) {
                await this.StepModel.insertMany(toInsert);
            }

            // 5. Resequence remaining day steps to contiguous 1..N after deletions
            if (omittedPhaseSteps.length > 0) {
                await resequenceOrdersAfterDelete(this.StepModel, { dayId: day._id });
            }

            // 6. Return authoritative ordered steps of THIS phase + day summary
            this.cache?.invalidateCurriculum();
            const [finalPhaseSteps, allFinalSteps] = await Promise.all([
                this.StepModel.find({ dayId: day._id, phaseType })
                    .sort({ order: 1, createdAt: 1 })
                    .lean()
                    .exec(),
                this.StepModel.find({ dayId: day._id })
                    .select('phaseType')
                    .lean()
                    .exec(),
            ]);

            const savedPhasesSet = new Set(allFinalSteps.map((s) => s.phaseType as PhaseType));
            const configuredPhases = (day.dayPhases ?? []) as PhaseType[];
            const savedPhases = configuredPhases.filter((p) => savedPhasesSet.has(p));
            const remainingPhases = configuredPhases.filter((p) => !savedPhasesSet.has(p));

            return {
                message: msg.dayContentUpdatedSuccess,
                dayId: day._id.toString(),
                phaseType,
                isPublished: day.isPublished !== false,
                count: finalPhaseSteps.length,
                deletedCount: omittedPhaseSteps.length,
                totalDaySteps: allFinalSteps.length,
                savedPhases,
                remainingPhases,
                steps: finalPhaseSteps.map((step) => ({
                    id: String(step._id),
                    phaseType: step.phaseType,
                    ...(step.tabNameAr ? { tabNameAr: step.tabNameAr } : {}),
                    ...(step.tabNameEn ? { tabNameEn: step.tabNameEn } : {}),
                    layoutType: step.layoutType,
                    order: step.order,
                    data: this.ensureAudioMetadata(step.data) as Record<string, unknown>,
                })),
            };
        } catch (err) {
            await this.rollbackUploadedAudioKeys(uploadedKeys, lang);
            throw err;
        }
    }

    /**
     * Returns saved day content grouped by phase (with `hasContent: true`) if steps exist in DB,
     * otherwise returns the ordered default phase/step/block layout blueprint for the day's pattern (`hasContent: false`).
     * Supports optional `phaseType` query filtering.
     */
    async getDayContentTemplate(
        dayId: string,
        query: GetDayContentQueryDto = {},
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);

        if (!isValidObjectId(dayId)) {
            throw new BadRequestException(msg.invalidDayId);
        }

        const day = await this.DayModel.findById(dayId).select('pattern dayPhases isPublished').lean().exec();
        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const stepFilter: Record<string, unknown> = { dayId: day._id };
        if (query.phaseType) {
            stepFilter.phaseType = query.phaseType;
        }

        const savedSteps = await this.StepModel.find(stepFilter)
            .sort({ order: 1, createdAt: 1 })
            .lean()
            .exec();

        const defaultTemplatePhases = DAY_PATTERN_TEMPLATES[day.pattern as DayPattern] ?? [];
        const defaultPhaseSet = new Set(defaultTemplatePhases.map((p) => p.phaseType));

        // Append any extra phases added to day.dayPhases that are not part of the pattern's default template
        const extraPhases = (day.dayPhases ?? [])
            .filter((phaseType) => !defaultPhaseSet.has(phaseType))
            .map((phaseType, idx) => ({
                order: defaultTemplatePhases.length + idx + 1,
                phaseType,
                steps: [] as PatternStepTemplate[],
            }));

        const combinedTemplatePhases = [...defaultTemplatePhases, ...extraPhases];

        // Group saved steps by phaseType
        const savedByPhase = new Map<PhaseType, Array<Record<string, unknown>>>();
        for (const step of savedSteps) {
            const phaseType = step.phaseType as PhaseType;
            if (!savedByPhase.has(phaseType)) {
                savedByPhase.set(phaseType, []);
            }

            const rawBlocks = Array.isArray((step.data as { blocks?: unknown[] })?.blocks)
                ? ((step.data as { blocks: Array<{ layoutType: StepLayoutType; data: Record<string, unknown> }> }).blocks)
                : [];

            const phaseStepsList = savedByPhase.get(phaseType)!;
            const stepIndexInPhase = phaseStepsList.length;

            phaseStepsList.push({
                id: String(step._id),
                order: step.order,
                phaseType,
                ...(step.tabNameAr ? { tabNameAr: step.tabNameAr } : {}),
                ...(step.tabNameEn ? { tabNameEn: step.tabNameEn } : {}),
                layoutType: step.layoutType,
                previewImageUrl: getPatternStepPreviewImageUrl(
                    day.pattern as DayPattern,
                    phaseType,
                    stepIndexInPhase,
                ),
                blocks: rawBlocks.map((block, idx) => ({
                    order: idx + 1,
                    layoutType: block.layoutType,
                    data: this.ensureAudioMetadata(block.data) as Record<string, unknown>,
                })),
            });
        }

        // Include any saved phase that isn't already in combinedTemplatePhases
        const templatePhaseSet = new Set(combinedTemplatePhases.map((p) => p.phaseType));
        const extraSavedPhases = Array.from(savedByPhase.keys())
            .filter((pt) => !templatePhaseSet.has(pt))
            .map((phaseType, idx) => ({
                order: combinedTemplatePhases.length + idx + 1,
                phaseType,
                steps: [] as PatternStepTemplate[],
            }));

        const allOrderedPhases = [...combinedTemplatePhases, ...extraSavedPhases];
        const filteredPhases = query.phaseType
            ? allOrderedPhases.filter((phase) => phase.phaseType === query.phaseType)
            : allOrderedPhases;

        const phases = filteredPhases.map((phase, idx) => {
            const savedForPhase = savedByPhase.get(phase.phaseType);
            if (savedForPhase && savedForPhase.length > 0) {
                return {
                    order: idx + 1,
                    phaseType: phase.phaseType,
                    hasContent: true,
                    stepsCount: savedForPhase.length,
                    steps: savedForPhase,
                };
            }

            return {
                order: phase.order,
                phaseType: phase.phaseType,
                hasContent: false,
                stepsCount: phase.steps.length,
                steps: phase.steps.map((step) => ({
                    ...step,
                    blocks: step.blocks.map((block) => ({
                        order: block.order,
                        layoutType: block.layoutType,
                        data: getEmptyLayoutData(block.layoutType),
                    })),
                })),
            };
        });

        const hasContent = savedSteps.length > 0;
        const dayHasContent = hasContent
            ? true
            : query.phaseType
                ? Boolean(await this.StepModel.exists({ dayId: day._id }))
                : false;

        const totalSteps = phases.reduce((sum, p) => sum + p.stepsCount, 0);

        return {
            message: msg.dayContentTemplateRetrievedSuccess,
            dayId: day._id.toString(),
            pattern: day.pattern,
            isPublished: day.isPublished !== false,
            hasContent,
            dayHasContent,
            totalSteps,
            phases,
        };
    }

    /**
     * Retrieves all days, optionally filtered by partId, lessonId, and/or isPublished.
     */
    async getAllDays(
        query: GetDaysQueryDto,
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

            let partLessonIds: Types.ObjectId[] | undefined;
            if (query.partId) {
                if (!isValidObjectId(query.partId)) {
                    throw new BadRequestException(msg.invalidPartId);
                }
                const part = this.PartModel
                    ? await this.PartModel.findById(query.partId).select('_id').lean().exec()
                    : null;
                if (!part) {
                    throw new NotFoundException(msg.partNotFound);
                }

                const unitsInPart = this.UnitModel
                    ? await this.UnitModel.find({ partId: query.partId }).select('_id').lean().exec()
                    : [];
                const unitIds = unitsInPart.map((u) => u._id);
                const lessonsInPart = unitIds.length > 0
                    ? await this.LessonModel.find({ unitId: { $in: unitIds } }).select('_id').lean().exec()
                    : [];
                partLessonIds = lessonsInPart.map((l) => l._id as Types.ObjectId);
            }

            if (query.lessonId) {
                await this.ensureLessonExists(query.lessonId, msg);
                if (
                    partLessonIds !== undefined &&
                    !partLessonIds.some((id) => id.toString() === query.lessonId)
                ) {
                    filter.lessonId = { $in: [] };
                } else {
                    filter.lessonId = query.lessonId;
                }
            } else if (partLessonIds !== undefined) {
                filter.lessonId = { $in: partLessonIds };
            }

            const pagination = resolvePagination(query);
            const dbQuery = this.DayModel.find(filter)
                .sort({ order: 1, createdAt: 1 })
                .populate(DAY_LESSON_POPULATE);

            if (pagination.enabled) {
                dbQuery.skip(pagination.skip).limit(pagination.limit);
            }

            const [days, totalItems] = await Promise.all([
                dbQuery.lean().exec(),
                pagination.enabled ? this.DayModel.countDocuments(filter).exec() : Promise.resolve(0),
            ]);

            return {
                message: msg.daysRetrievedSuccess,
                count: days.length,
                ...(pagination.enabled
                    ? { pagination: buildPaginationMeta(totalItems, pagination.page, pagination.limit) }
                    : {}),
                days: days.map((day) => this.formatDay(day as unknown as Day)),
            };
        };

        if (this.cache) {
            const cacheKey = `${CACHE_PREFIX.CURRICULUM}days:list:${lang}:${query.partId ?? 'all'}:${query.lessonId ?? 'all'}:${isPublishedFilter ?? 'all'}:${query.page ?? 'all'}:${query.limit ?? 'all'}`;
            return this.cache.getOrSet(cacheKey, CACHE_TTL_MS.CURRICULUM, loader);
        }

        return loader();
    }

    /**
     * Retrieves a single day by its identifier.
     */
    async getDayById(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateDayId(id, msg);

        const loader = async () => {
            const day = await this.DayModel.findById(id)
                .populate(DAY_LESSON_POPULATE)
                .lean()
                .exec();

            if (!day) {
                throw new NotFoundException(msg.dayNotFound);
            }

            return {
                message: msg.dayRetrievedSuccess,
                day: this.formatDay(day as unknown as Day),
            };
        };

        if (this.cache) {
            return this.cache.getOrSet(
                `${CACHE_PREFIX.CURRICULUM}days:id:${lang}:${id}`,
                CACHE_TTL_MS.CURRICULUM,
                loader,
            );
        }

        return loader();
    }

    /**
     * Updates an existing day.
     */
    async updateDay(
        id: string,
        updateDayDto: UpdateDayDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateDayId(id, msg);

        const existingDay = await this.DayModel.findById(id).exec();
        if (!existingDay) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const updateData: Partial<{
            nameAr: string;
            nameEn: string;
            hintAr: string;
            hintEn: string;
            headerTextAr: string;
            headerTextEn: string;
            purposeAr: string;
            purposeEn: string;
            fromPage: number;
            toPage: number;
            pattern: DayPattern;
            dayPhases: PhaseType[];
            expectedTime: number;
            isPublished: boolean;
            lessonId: string;
            order: number;
        }> = {};

        if (updateDayDto.nameAr !== undefined) {
            updateData.nameAr = updateDayDto.nameAr.trim();
        }
        if (updateDayDto.nameEn !== undefined) {
            updateData.nameEn = updateDayDto.nameEn.trim();
        }
        if (updateDayDto.hintAr !== undefined) {
            updateData.hintAr = updateDayDto.hintAr.trim();
        }
        if (updateDayDto.hintEn !== undefined) {
            updateData.hintEn = updateDayDto.hintEn.trim();
        }
        if (updateDayDto.headerTextAr !== undefined) {
            updateData.headerTextAr = updateDayDto.headerTextAr.trim();
        }
        if (updateDayDto.headerTextEn !== undefined) {
            updateData.headerTextEn = updateDayDto.headerTextEn.trim();
        }
        if (updateDayDto.purposeAr !== undefined) {
            updateData.purposeAr = updateDayDto.purposeAr.trim();
        }
        if (updateDayDto.purposeEn !== undefined) {
            updateData.purposeEn = updateDayDto.purposeEn.trim();
        }
        if (updateDayDto.fromPage !== undefined) {
            updateData.fromPage = updateDayDto.fromPage;
        }
        if (updateDayDto.toPage !== undefined) {
            updateData.toPage = updateDayDto.toPage;
        }
        if (updateDayDto.pattern !== undefined) {
            updateData.pattern = updateDayDto.pattern;
        }
        if (updateDayDto.dayPhases !== undefined) {
            updateData.dayPhases = updateDayDto.dayPhases;
        }
        if (updateDayDto.expectedTime !== undefined) {
            updateData.expectedTime = updateDayDto.expectedTime;
        }
        if (updateDayDto.isPublished !== undefined) {
            updateData.isPublished = updateDayDto.isPublished;
        }
        if (updateDayDto.order !== undefined) {
            updateData.order = updateDayDto.order;
        }

        if (updateData.fromPage !== undefined || updateData.toPage !== undefined) {
            const effectiveFromPage = updateData.fromPage ?? existingDay.fromPage;
            const effectiveToPage = updateData.toPage ?? existingDay.toPage;
            if (effectiveFromPage !== undefined && effectiveToPage !== undefined) {
                this.validatePageRange(effectiveFromPage, effectiveToPage, msg);
            }
        }

        const targetLessonId = updateDayDto.lessonId ?? existingDay.lessonId.toString();

        if (updateDayDto.lessonId !== undefined) {
            await this.ensureLessonExists(updateDayDto.lessonId, msg);
            updateData.lessonId = updateDayDto.lessonId;
        }

        if (
            updateData.nameAr !== undefined ||
            updateData.nameEn !== undefined ||
            updateData.lessonId !== undefined
        ) {
            await this.ensureUniqueNamesInLesson(
                msg,
                targetLessonId,
                updateData.nameAr ?? existingDay.nameAr,
                updateData.nameEn ?? existingDay.nameEn,
                id,
            );
        }

        const oldLessonId = existingDay.lessonId.toString();
        const movingParent = targetLessonId !== oldLessonId;

        if (movingParent) {
            updateData.order = await resolveOrderForCreate(
                this.DayModel,
                updateDayDto.order,
                msg.dayOrderAlreadyExists,
                { lessonId: targetLessonId },
            );
        } else if (updateData.order !== undefined && updateData.order !== existingDay.order) {
            await resolveOrderForUpdate(
                this.DayModel,
                existingDay._id,
                existingDay.order,
                updateData.order,
                msg.dayOrderAlreadyExists,
                { lessonId: targetLessonId },
            );
        }

        const updatedDay = Object.keys(updateData).length > 0
            ? await this.DayModel.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true },
            ).exec()
            : existingDay;

        if (movingParent) {
            await resequenceOrdersAfterDelete(this.DayModel, { lessonId: oldLessonId });
            await Promise.all([
                this.syncLessonDaysCount(oldLessonId),
                this.syncLessonDaysCount(targetLessonId),
            ]);
        }

        await updatedDay!.populate('lessonId', LESSON_POPULATE_FIELDS);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.dayUpdatedSuccess,
            day: this.formatDay(updatedDay!),
        };
    }

    /**
     * Deletes a day and all linked phases and steps.
     */
    async deleteDay(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateDayId(id, msg);

        const day = await this.DayModel.findById(id)
            .populate(DAY_LESSON_POPULATE)
            .exec();

        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        const lessonId = day.lessonId?._id?.toString() ?? day.lessonId.toString();
        const deletedCounts = await this.curriculumCleanupService.deleteFromDay(day._id);
        await Promise.all([
            resequenceOrdersAfterDelete(this.DayModel, { lessonId }),
            this.syncLessonDaysCount(lessonId),
        ]);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.dayDeletedSuccess,
            day: this.formatDay(day),
            deletedCounts,
        };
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
            throw new BadRequestException(msg.invalidDayPageRange);
        }
    }

    /**
     * Recalculates and persists the total number of Day documents for a lesson.
     */
    private async syncLessonDaysCount(lessonId: string) {
        const daysCount = await this.DayModel.countDocuments({ lessonId }).exec();
        await this.LessonModel.findByIdAndUpdate(lessonId, { $set: { days: daysCount } }).exec();
    }

    /**
     * Validates that the provided day ObjectId is well-formed.
     */
    private validateDayId(id: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidDayId);
        }
    }

    /**
     * Ensures the referenced Lesson exists before creating or linking a day to it.
     */
    private async ensureLessonExists(
        lessonId: string,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (!isValidObjectId(lessonId)) {
            throw new BadRequestException(msg.invalidLessonId);
        }

        const exists = await this.LessonModel.exists({ _id: lessonId });
        if (!exists) {
            throw new NotFoundException(msg.lessonNotFound);
        }
    }

    /**
     * Ensures no duplicate Arabic or English day name exists within the same lesson.
     */
    private async ensureUniqueNamesInLesson(
        msg: ReturnType<typeof getMessages>,
        lessonId: string,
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
            lessonId,
            $or: orConditions,
        };

        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existing = await this.DayModel.findOne(query).exec();
        if (existing) {
            throw new ConflictException(msg.dayAlreadyExists);
        }
    }

    /**
     * Scans step data objects for `file:<fieldName>` audioUrl placeholders, validates every
     * referenced file up front, uploads each unique file to Cloudflare R2 in the appropriate
     * folder, and replaces each placeholder with the public R2 URL.
     */
    private async resolveAudioPlaceholdersForSteps(
        steps: Array<{ data: Record<string, unknown> }>,
        files: UploadedAudioFile[],
        lang: AppLanguage | 'ar' | 'en',
    ): Promise<string[]> {
        const FILE_PREFIX = 'file:';
        const fileByField = new Map<string, UploadedAudioFile>();
        for (const f of files ?? []) {
            if (f.fieldname) {
                fileByField.set(f.fieldname, f);
            }
        }

        // 1. Collect all referenced placeholders and determine target R2 folder per fieldName
        const fieldFolderMap = new Map<string, AudioFolder>();
        const collectPlaceholders = (node: unknown, currentFolder: AudioFolder) => {
            if (!node || typeof node !== 'object') return;
            if (Array.isArray(node)) {
                for (const el of node) collectPlaceholders(el, currentFolder);
                return;
            }
            const rec = node as Record<string, unknown>;
            const folder =
                typeof rec.layoutType === 'string'
                    ? this.resolveAudioFolderForLayout(rec.layoutType)
                    : currentFolder;

            for (const [k, v] of Object.entries(rec)) {
                if (k === 'audioUrl' && typeof v === 'string' && v.startsWith(FILE_PREFIX)) {
                    const fieldName = v.slice(FILE_PREFIX.length).trim();
                    if (!fieldName) {
                        throw new BadRequestException('Invalid empty audio file placeholder "file:".');
                    }
                    if (!fieldFolderMap.has(fieldName)) {
                        fieldFolderMap.set(fieldName, folder);
                    }
                } else if (v && typeof v === 'object') {
                    collectPlaceholders(v, folder);
                }
            }
        };

        for (const step of steps) {
            collectPlaceholders(step.data, AudioFolder.GENERAL);
        }

        if (fieldFolderMap.size === 0) {
            return [];
        }

        if (!this.r2StorageService) {
            throw new BadRequestException('R2 storage service is unavailable.');
        }

        // 2. Fail-fast validation: ensure every placeholder has a valid attached audio file BEFORE uploading anything
        for (const fieldName of fieldFolderMap.keys()) {
            const file = fileByField.get(fieldName);
            if (!file) {
                throw new BadRequestException(
                    `Missing uploaded audio file for placeholder "file:${fieldName}".`,
                );
            }
            this.r2StorageService.validateAudioFile(file, lang);
        }

        // 3. Upload all unique referenced files to Cloudflare R2 in parallel
        const entries = Array.from(fieldFolderMap.entries());
        const uploadedByField = new Map<string, UploadedAudioMetadata>();
        const uploadedKeys: string[] = [];

        try {
            const results = await Promise.all(
                entries.map(async ([fieldName, folder]) => {
                    const file = fileByField.get(fieldName)!;
                    const res = await this.r2StorageService!.uploadAudio(file, folder, lang);
                    const audioMeta: UploadedAudioMetadata = res.audio ?? {
                        url: res.audioUrl,
                        name: file.originalname,
                        duration: null,
                    };
                    return { fieldName, key: res.key, audio: audioMeta };
                }),
            );
            for (const r of results) {
                uploadedByField.set(r.fieldName, r.audio);
                uploadedKeys.push(r.key);
            }
        } catch (err) {
            await this.rollbackUploadedAudioKeys(uploadedKeys, lang);
            throw err;
        }

        // 4. Replace every `file:<fieldName>` placeholder with its uploaded R2 audioUrl + audio metadata object
        const replacePlaceholders = (node: unknown): unknown => {
            if (!node || typeof node !== 'object') return node;
            if (Array.isArray(node)) return node.map((el) => replacePlaceholders(el));
            const out: Record<string, unknown> = {};
            for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
                if (k === 'audioUrl' && typeof v === 'string' && v.startsWith(FILE_PREFIX)) {
                    const fieldName = v.slice(FILE_PREFIX.length).trim();
                    const uploaded = uploadedByField.get(fieldName);
                    if (uploaded) {
                        out.audioUrl = uploaded.url;
                        out.audio = uploaded;
                    } else {
                        out[k] = v;
                    }
                } else {
                    out[k] = replacePlaceholders(v);
                }
            }
            return out;
        };

        for (const step of steps) {
            step.data = replacePlaceholders(step.data) as Record<string, unknown>;
        }

        return uploadedKeys;
    }

    private resolveAudioFolderForLayout(layoutType: string): AudioFolder {
        switch (layoutType) {
            case StepLayoutType.QURAN_EXAMPLES:
                return AudioFolder.QURAN;
            case StepLayoutType.GRID_2:
            case StepLayoutType.GRID_3:
            case StepLayoutType.GRID_4:
            case StepLayoutType.GRID_5:
            case StepLayoutType.RULE_CARD:
            case StepLayoutType.LETTER_FORMS_WORD_BUILDER:
            case StepLayoutType.TILE_GROUPS:
            case StepLayoutType.LETTER_CARDS:
            case StepLayoutType.ARCH_LETTER:
            case StepLayoutType.LETTER_TRAIN:
                return AudioFolder.LETTERS;
            case StepLayoutType.PARTS_TO_WORD:
            case StepLayoutType.TRANSFORM_TABLE:
            case StepLayoutType.NOTEBOOK_PAIRS:
            case StepLayoutType.SYLLABLE_WORD_PAIRS:
            case StepLayoutType.PICTURE_WORD:
                return AudioFolder.WORDS;
            default:
                return AudioFolder.GENERAL;
        }
    }

    /**
     * Recursively guarantees that any object carrying a non-empty `audioUrl` string also has a
     * structured `audio: { url, name, duration }` metadata object (for JSON-only URLs and legacy DB rows).
     */
    private ensureAudioMetadata(node: unknown): unknown {
        if (!node || typeof node !== 'object') return node;
        if (Array.isArray(node)) return node.map((el) => this.ensureAudioMetadata(el));

        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
            out[k] = this.ensureAudioMetadata(v);
        }

        if (typeof out.audioUrl === 'string' && out.audioUrl.trim() && !out.audio) {
            const cleanUrl = out.audioUrl.trim();
            const urlPath = cleanUrl.split('?')[0];
            out.audio = {
                url: cleanUrl,
                name: path.basename(urlPath) || cleanUrl,
                duration: null,
            };
        }

        return out;
    }

    private async rollbackUploadedAudioKeys(keys: string[], lang: AppLanguage | 'ar' | 'en') {
        if (!this.r2StorageService || keys.length === 0) return;
        await Promise.allSettled(
            keys.map((key) => this.r2StorageService!.deleteAudio({ key }, lang)),
        );
    }

    /**
     * Formats sanitized day response object with linked partId and lesson details when populated.
     */
    private formatDay(day: Day) {
        const lessonDoc = day.lessonId as unknown as {
            _id?: { toString(): string };
            nameAr?: string;
            nameEn?: string;
            days?: number;
            unitId?:
                | {
                    _id?: { toString(): string };
                    nameAr?: string;
                    nameEn?: string;
                    order?: number;
                    partId?:
                        | {
                            _id?: { toString(): string };
                            partNameAr?: string;
                            partNameEn?: string;
                            order?: number;
                        }
                        | { toString(): string };
                }
                | { toString(): string };
        };
        const isPopulated = Boolean(lessonDoc && typeof lessonDoc === 'object' && lessonDoc.nameAr);
        const unitDoc =
            isPopulated && lessonDoc.unitId && typeof lessonDoc.unitId === 'object' && 'nameAr' in lessonDoc.unitId
                ? lessonDoc.unitId
                : undefined;
        const partDoc =
            unitDoc?.partId && typeof unitDoc.partId === 'object' && 'partNameAr' in unitDoc.partId
                ? unitDoc.partId
                : undefined;
        const resolvedUnitId =
            unitDoc?._id?.toString() ??
            (isPopulated && lessonDoc.unitId && !('nameAr' in lessonDoc.unitId)
                ? String(lessonDoc.unitId)
                : undefined);

        return {
            id: day._id.toString(),
            nameAr: day.nameAr,
            nameEn: day.nameEn,
            hintAr: day.hintAr,
            hintEn: day.hintEn,
            headerTextAr: day.headerTextAr,
            headerTextEn: day.headerTextEn,
            purposeAr: day.purposeAr,
            purposeEn: day.purposeEn,
            fromPage: day.fromPage,
            toPage: day.toPage,
            pattern: day.pattern,
            allowedLayouts: getAllowedLayoutsForPattern(day.pattern),
            allowedBlockLayouts: getAllowedBlockLayoutsForPattern(day.pattern),
            dayPhases: day.dayPhases ?? [],
            expectedTime: day.expectedTime ?? 15,
            isPublished: day.isPublished ?? true,
            ...(partDoc && {
                partId: {
                    id: partDoc._id!.toString(),
                    partNameAr: partDoc.partNameAr,
                    partNameEn: partDoc.partNameEn,
                    order: partDoc.order ?? 1,
                },
            }),
            ...(unitDoc && {
                unit: {
                    id: unitDoc._id!.toString(),
                    nameAr: unitDoc.nameAr,
                    nameEn: unitDoc.nameEn,
                },
            }),
            lessonId: isPopulated ? lessonDoc._id!.toString() : day.lessonId.toString(),
            order: day.order ?? 1,
            updatedAt: (day as unknown as { updatedAt?: Date }).updatedAt ?? null,
            ...(isPopulated && {
                lesson: {
                    id: lessonDoc._id!.toString(),
                    nameAr: lessonDoc.nameAr,
                    nameEn: lessonDoc.nameEn,
                    days: lessonDoc.days,
                    unitId: resolvedUnitId,
                },
            }),
        };
    }
}
