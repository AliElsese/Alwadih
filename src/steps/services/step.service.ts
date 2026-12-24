import {
    BadRequestException,
    Injectable,
    NotFoundException,
    Optional,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, isValidObjectId } from 'mongoose';
import { Step } from '../schemas/step.schema.js';
import { Day } from '../../days/schemas/day.schema.js';
import { getAllowedLayoutsForPattern } from '../../days/enums/day-pattern.enum.js';
import { PhaseType } from '../../days/enums/phase-type.enum.js';
import { StepLayoutType } from '../enums/step.enum.js';
import { validateStepLayoutData } from '../layouts/step-layout.validator.js';
import { CreateStepDto } from '../dtos/create-step.dto.js';
import { UpdateStepDto } from '../dtos/update-step.dto.js';
import { GetStepsQueryDto } from '../dtos/get-steps-query.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    resolveOrderForCreate,
    shiftOrdersAfterDelete,
    shiftOrdersForUpdate,
} from '../../common/utils/order.util.js';
import { buildPaginationMeta, resolvePagination } from '../../common/utils/pagination.util.js';
import { CurriculumCleanupService } from '../../common/curriculum/curriculum-cleanup.service.js';
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from '../../common/cache/app-cache.service.js';

const DAY_POPULATE_FIELDS = 'nameAr nameEn pattern dayPhases lessonId';

@Injectable()
export class StepService {
    constructor(
        @InjectModel(Step.name) private StepModel: Model<Step>,
        @InjectModel(Day.name) private DayModel: Model<Day>,
        private readonly curriculumCleanupService: CurriculumCleanupService,
        @Optional() private readonly cache?: AppCacheService,
    ) { }

    /**
     * Creates a new step linked directly to an existing day and one of its phases.
     */
    async createStep(
        createStepDto: CreateStepDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const tabNameAr = createStepDto.tabNameAr?.trim();
        const tabNameEn = createStepDto.tabNameEn?.trim();
        const { layoutType, data, dayId, phaseType } = createStepDto;

        const day = await this.ensureDayExists(dayId, msg);
        this.ensurePhaseAllowedForDay(day.dayPhases, phaseType, msg);
        this.ensureLayoutAllowedForDay(day.pattern, layoutType, msg);

        const layoutValidation = validateStepLayoutData(layoutType, data);
        if (!layoutValidation.valid) {
            throw new BadRequestException(layoutValidation.message ?? msg.invalidStepData);
        }

        const order = await resolveOrderForCreate(this.StepModel, createStepDto.order, {
            parentFilter: { dayId },
            confirmOrder: createStepDto.confirmOrder,
            lang,
        });

        const createdStep = await this.StepModel.create({
            ...(tabNameAr !== undefined && { tabNameAr }),
            ...(tabNameEn !== undefined && { tabNameEn }),
            layoutType,
            data,
            dayId,
            phaseType,
            order,
        });

        await createdStep.populate('dayId', DAY_POPULATE_FIELDS);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.stepCreatedSuccess,
            step: this.formatStep(createdStep),
        };
    }

    /**
     * Retrieves all steps, optionally filtered by dayId and/or phaseType.
     */
    async getAllSteps(
        query: GetStepsQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const loader = async () => {
            const msg = getMessages(lang);
            const filter: Record<string, string> = {};

            if (query.dayId) {
                await this.ensureDayExists(query.dayId, msg);
                filter.dayId = query.dayId;
            }
            if (query.phaseType) {
                filter.phaseType = query.phaseType;
            }

            const pagination = resolvePagination(query);
            const dbQuery = this.StepModel.find(filter)
                .sort({ order: 1, createdAt: 1 })
                .populate('dayId', DAY_POPULATE_FIELDS);

            if (pagination.enabled) {
                dbQuery.skip(pagination.skip).limit(pagination.limit);
            }

            const [steps, totalItems] = await Promise.all([
                dbQuery.lean().exec(),
                pagination.enabled ? this.StepModel.countDocuments(filter).exec() : Promise.resolve(0),
            ]);

            return {
                message: msg.stepsRetrievedSuccess,
                count: steps.length,
                ...(pagination.enabled
                    ? { pagination: buildPaginationMeta(totalItems, pagination.page, pagination.limit) }
                    : {}),
                steps: steps.map((step) => this.formatStep(step as unknown as Step)),
            };
        };

        if (this.cache) {
            const cacheKey = `${CACHE_PREFIX.CURRICULUM}steps:list:${lang}:${query.dayId ?? 'all'}:${query.phaseType ?? 'all'}:${query.page ?? 'all'}:${query.limit ?? 'all'}`;
            return this.cache.getOrSet(cacheKey, CACHE_TTL_MS.CURRICULUM, loader);
        }

        return loader();
    }

    /**
     * Retrieves a single step by its identifier.
     */
    async getStepById(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateStepId(id, msg);

        const loader = async () => {
            const step = await this.StepModel.findById(id)
                .populate('dayId', DAY_POPULATE_FIELDS)
                .lean()
                .exec();

            if (!step) {
                throw new NotFoundException(msg.stepNotFound);
            }

            return {
                message: msg.stepRetrievedSuccess,
                step: this.formatStep(step as unknown as Step),
            };
        };

        if (this.cache) {
            return this.cache.getOrSet(
                `${CACHE_PREFIX.CURRICULUM}steps:id:${lang}:${id}`,
                CACHE_TTL_MS.CURRICULUM,
                loader,
            );
        }

        return loader();
    }

    /**
     * Updates an existing step.
     */
    async updateStep(
        id: string,
        updateStepDto: UpdateStepDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateStepId(id, msg);

        const existingStep = await this.StepModel.findById(id).exec();
        if (!existingStep) {
            throw new NotFoundException(msg.stepNotFound);
        }

        const updateData: Partial<{
            tabNameAr: string;
            tabNameEn: string;
            layoutType: StepLayoutType;
            data: Record<string, unknown>;
            dayId: string;
            phaseType: PhaseType;
            order: number;
        }> = {};

        if (updateStepDto.tabNameAr !== undefined) {
            updateData.tabNameAr = updateStepDto.tabNameAr.trim();
        }
        if (updateStepDto.tabNameEn !== undefined) {
            updateData.tabNameEn = updateStepDto.tabNameEn.trim();
        }
        if (updateStepDto.layoutType !== undefined) {
            updateData.layoutType = updateStepDto.layoutType;
        }
        if (updateStepDto.data !== undefined) {
            updateData.data = updateStepDto.data;
        }
        if (updateStepDto.dayId !== undefined) {
            updateData.dayId = updateStepDto.dayId;
        }
        if (updateStepDto.phaseType !== undefined) {
            updateData.phaseType = updateStepDto.phaseType;
        }
        if (updateStepDto.order !== undefined) {
            updateData.order = updateStepDto.order;
        }

        const targetDayId = updateData.dayId ?? existingStep.dayId.toString();

        if (
            updateData.dayId !== undefined ||
            updateData.phaseType !== undefined ||
            updateData.layoutType !== undefined ||
            updateData.data !== undefined
        ) {
            const targetDay = await this.ensureDayExists(targetDayId, msg);
            const finalPhaseType = updateData.phaseType ?? existingStep.phaseType;
            const finalLayoutType = updateData.layoutType ?? existingStep.layoutType;
            this.ensurePhaseAllowedForDay(targetDay.dayPhases, finalPhaseType, msg);
            this.ensureLayoutAllowedForDay(targetDay.pattern, finalLayoutType, msg);
        }

        if (updateData.layoutType !== undefined || updateData.data !== undefined) {
            const finalLayoutType = updateData.layoutType ?? existingStep.layoutType;
            const finalData = updateData.data ?? (existingStep.data as Record<string, unknown>);
            const layoutValidation = validateStepLayoutData(finalLayoutType, finalData);
            if (!layoutValidation.valid) {
                throw new BadRequestException(layoutValidation.message ?? msg.invalidStepData);
            }
        }

        const oldDayId = existingStep.dayId.toString();
        const movingParent = targetDayId !== oldDayId;

        if (movingParent) {
            updateData.order = await resolveOrderForCreate(
                this.StepModel,
                updateStepDto.order,
                {
                    parentFilter: { dayId: targetDayId },
                    confirmOrder: updateStepDto.confirmOrder,
                    lang,
                },
            );
        } else if (updateData.order !== undefined && updateData.order !== existingStep.order) {
            await shiftOrdersForUpdate(
                this.StepModel,
                existingStep._id,
                existingStep.order,
                updateData.order,
                {
                    parentFilter: { dayId: targetDayId },
                    confirmOrder: updateStepDto.confirmOrder,
                    lang,
                },
            );
        }

        const updatedStep = Object.keys(updateData).length > 0
            ? await this.StepModel.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true },
            )
                .populate('dayId', DAY_POPULATE_FIELDS)
                .exec()
            : await existingStep.populate('dayId', DAY_POPULATE_FIELDS);

        if (movingParent) {
            await shiftOrdersAfterDelete(this.StepModel, existingStep.order, { dayId: oldDayId });
        }

        this.cache?.invalidateCurriculum();

        return {
            message: msg.stepUpdatedSuccess,
            step: this.formatStep(updatedStep!),
        };
    }

    /**
     * Deletes a step by its identifier and removes its references from user progress.
     */
    async deleteStep(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validateStepId(id, msg);

        const step = await this.StepModel.findById(id)
            .populate('dayId', DAY_POPULATE_FIELDS)
            .exec();

        if (!step) {
            throw new NotFoundException(msg.stepNotFound);
        }

        const dayId = (step.dayId as unknown as { _id?: unknown })?._id ?? step.dayId;
        await this.curriculumCleanupService.deleteFromStep(step._id);
        await shiftOrdersAfterDelete(this.StepModel, step.order, { dayId });
        this.cache?.invalidateCurriculum();

        return {
            message: msg.stepDeletedSuccess,
            step: this.formatStep(step),
        };
    }

    /**
     * Validates that the provided step ObjectId is well-formed.
     */
    private validateStepId(id: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidStepId);
        }
    }

    /**
     * Ensures the referenced Day exists and returns its pattern and dayPhases.
     */
    private async ensureDayExists(
        dayId: string,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (!isValidObjectId(dayId)) {
            throw new BadRequestException(msg.invalidDayId);
        }

        const day = await this.DayModel.findById(dayId)
            .select('_id pattern dayPhases')
            .lean()
            .exec();
        if (!day) {
            throw new NotFoundException(msg.dayNotFound);
        }

        return day;
    }

    /**
     * Ensures the step's phaseType is enabled on the parent Day.
     */
    private ensurePhaseAllowedForDay(
        dayPhases: PhaseType[] | undefined,
        phaseType: PhaseType,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (Array.isArray(dayPhases) && dayPhases.length > 0 && !dayPhases.includes(phaseType)) {
            throw new BadRequestException(msg.phaseNotEnabledForDay);
        }
    }

    /**
     * Validates that the step's top-level layoutType is allowed by its parent Day's pattern.
     * Inner BLOCKS layouts may use any valid StepLayoutType validated by validateStepLayoutData.
     */
    private ensureLayoutAllowedForDay(
        pattern: Day['pattern'] | undefined,
        layoutType: StepLayoutType,
        msg: ReturnType<typeof getMessages>,
    ) {
        if (!pattern) {
            return;
        }

        const allowedLayouts = getAllowedLayoutsForPattern(pattern);
        if (!allowedLayouts.includes(layoutType)) {
            throw new BadRequestException(
                `${msg.layoutNotAllowedForDayPattern} (${pattern} allows: ${allowedLayouts.join(', ')})`,
            );
        }
    }

    /**
     * Formats sanitized step response object with linked day details when populated.
     */
    private formatStep(step: Step) {
        const dayDoc = step.dayId as unknown as {
            _id?: { toString(): string };
            nameAr?: string;
            nameEn?: string;
            pattern?: string;
            dayPhases?: PhaseType[];
            lessonId?: { toString(): string };
        };
        const isPopulated = Boolean(dayDoc && typeof dayDoc === 'object' && dayDoc.nameAr);

        return {
            id: step._id.toString(),
            ...(step.tabNameAr && { tabNameAr: step.tabNameAr }),
            ...(step.tabNameEn && { tabNameEn: step.tabNameEn }),
            layoutType: step.layoutType,
            data: step.data,
            dayId: isPopulated ? dayDoc._id!.toString() : step.dayId.toString(),
            phaseType: step.phaseType,
            order: step.order ?? 1,
            ...(isPopulated && {
                day: {
                    id: dayDoc._id!.toString(),
                    nameAr: dayDoc.nameAr,
                    nameEn: dayDoc.nameEn,
                    pattern: dayDoc.pattern,
                    dayPhases: dayDoc.dayPhases,
                    lessonId: dayDoc.lessonId?.toString(),
                },
            }),
        };
    }
}
