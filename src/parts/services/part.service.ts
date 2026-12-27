import { BadRequestException, ConflictException, Injectable, NotFoundException, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Part } from '../schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { Model, isValidObjectId } from 'mongoose';
import { AddPartDto } from '../dtos/add-part.dto.js';
import { UpdatePartDto } from '../dtos/update-part.dto.js';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    resequenceOrdersAfterDelete,
    resolveOrderForCreate,
    resolveOrderForUpdate,
} from '../../common/utils/order.util.js';
import { PartColor } from '../enums/part-color.enum.js';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { buildPaginationMeta, resolvePagination } from '../../common/utils/pagination.util.js';
import { syncUnitLabelsForPart } from '../../common/utils/unit-label.util.js';
import { CurriculumCleanupService } from '../../common/curriculum/curriculum-cleanup.service.js';
import { AppCacheService, CACHE_PREFIX, CACHE_TTL_MS } from '../../common/cache/app-cache.service.js';

@Injectable()
export class PartService {
    constructor(
        @InjectModel(Part.name) private PartModel: Model<Part>,
        @InjectModel(Unit.name) private UnitModel: Model<Unit>,
        @InjectModel(Lesson.name) private LessonModel: Model<Lesson>,
        private readonly curriculumCleanupService: CurriculumCleanupService,
        @Optional() private readonly cache?: AppCacheService,
    ) { }

    /**
        * Creates a new part entry after verifying uniqueness of Arabic and English names.
    */
    async addPart(
        addPartDto: AddPartDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const partNameAr = addPartDto.partNameAr.trim();
        const partNameEn = addPartDto.partNameEn.trim();

        await this.ensureUniquePartNames(msg, partNameAr, partNameEn);
        const order = await resolveOrderForCreate(
            this.PartModel,
            addPartDto.order,
            msg.partOrderAlreadyExists,
        );

        const createdPart = await this.PartModel.create({
            partNameAr,
            partNameEn,
            color: addPartDto.color,
            order,
        });
        this.cache?.invalidateCurriculum();

        return {
            message: msg.partCreatedSuccess,
            part: this.formatPart(createdPart),
        };
    }

    /**
        * Retrieves all parts ordered by display order, then creation date.
    */
    async getAllParts(
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
        query?: PaginationQueryDto,
    ) {
        const loader = async () => {
            const msg = getMessages(lang);
            const pagination = resolvePagination(query);

            const dbQuery = this.PartModel.find()
                .select('partNameAr partNameEn color order updatedAt')
                .sort({ order: 1, createdAt: 1 });
            if (pagination.enabled) {
                dbQuery.skip(pagination.skip).limit(pagination.limit);
            }

            const [parts, totalItems] = await Promise.all([
                dbQuery.lean().exec(),
                pagination.enabled ? this.PartModel.countDocuments().exec() : Promise.resolve(0),
            ]);

            return {
                message: msg.partsRetrievedSuccess,
                count: parts.length,
                ...(pagination.enabled
                    ? { pagination: buildPaginationMeta(totalItems, pagination.page, pagination.limit) }
                    : {}),
                parts: parts.map((part) => this.formatPart(part as unknown as Part)),
            };
        };

        if (this.cache) {
            const cacheKey = `${CACHE_PREFIX.CURRICULUM}parts:list:${lang}:${query?.page ?? 'all'}:${query?.limit ?? 'all'}`;
            return this.cache.getOrSet(cacheKey, CACHE_TTL_MS.CURRICULUM, loader);
        }

        return loader();
    }

    /**
        * Retrieves a single part by its identifier.
    */
    async getPartById(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validatePartId(id, msg);

        const loader = async () => {
            const part = await this.PartModel.findById(id)
                .select('partNameAr partNameEn color order updatedAt')
                .lean()
                .exec();
            if (!part) {
                throw new NotFoundException(msg.partNotFound);
            }

            return {
                message: msg.partRetrievedSuccess,
                part: this.formatPart(part as unknown as Part),
            };
        };

        if (this.cache) {
            return this.cache.getOrSet(
                `${CACHE_PREFIX.CURRICULUM}parts:id:${lang}:${id}`,
                CACHE_TTL_MS.CURRICULUM,
                loader,
            );
        }

        return loader();
    }

    /**
        * Partially updates an existing part's Arabic and/or English name.
    */
    async updatePart(
        id: string,
        updatePartDto: UpdatePartDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validatePartId(id, msg);

        const existingPart = await this.PartModel.findById(id).exec();
        if (!existingPart) {
            throw new NotFoundException(msg.partNotFound);
        }

        const updateData: Partial<{ partNameAr: string; partNameEn: string; color: PartColor; order: number }> = {};

        if (updatePartDto.partNameAr !== undefined) {
            updateData.partNameAr = updatePartDto.partNameAr.trim();
        }
        if (updatePartDto.partNameEn !== undefined) {
            updateData.partNameEn = updatePartDto.partNameEn.trim();
        }
        if (updatePartDto.color !== undefined) {
            updateData.color = updatePartDto.color;
        }
        if (updatePartDto.order !== undefined) {
            updateData.order = updatePartDto.order;
        }

        await this.ensureUniquePartNames(
            msg,
            updateData.partNameAr,
            updateData.partNameEn,
            id,
        );

        if (updateData.order !== undefined && updateData.order !== existingPart.order) {
            await resolveOrderForUpdate(
                this.PartModel,
                existingPart._id,
                existingPart.order,
                updateData.order,
                msg.partOrderAlreadyExists,
            );
        }

        const updatedPart = Object.keys(updateData).length > 0
            ? await this.PartModel.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true },
            ).exec()
            : existingPart;

        if (!updatedPart) {
            throw new NotFoundException(msg.partNotFound);
        }

        if (updateData.partNameAr !== undefined || updateData.partNameEn !== undefined) {
            await syncUnitLabelsForPart(
                this.UnitModel,
                this.LessonModel,
                updatedPart._id,
                updatedPart.partNameAr,
                updatedPart.partNameEn,
            );
        }

        this.cache?.invalidateCurriculum();

        return {
            message: msg.partUpdatedSuccess,
            part: this.formatPart(updatedPart),
        };
    }

    /**
        * Deletes a part and all linked units, lessons, days, phases, and steps.
    */
    async deletePart(
        id: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        this.validatePartId(id, msg);

        const part = await this.PartModel.findById(id).exec();
        if (!part) {
            throw new NotFoundException(msg.partNotFound);
        }

        const deletedCounts = await this.curriculumCleanupService.deleteFromPart(part._id);
        await resequenceOrdersAfterDelete(this.PartModel);
        this.cache?.invalidateCurriculum();

        return {
            message: msg.partDeletedSuccess,
            part: this.formatPart(part),
            deletedCounts,
        };
    }

    /**
        * Validates that the provided MongoDB ObjectId is well-formed.
    */
    private validatePartId(id: string, msg: ReturnType<typeof getMessages>) {
        if (!isValidObjectId(id)) {
            throw new BadRequestException(msg.invalidPartId);
        }
    }

    /**
        * Ensures no other part already uses the provided Arabic or English name.
    */
    private async ensureUniquePartNames(
        msg: ReturnType<typeof getMessages>,
        partNameAr?: string,
        partNameEn?: string,
        excludeId?: string,
    ) {
        const orConditions: Array<Record<string, string>> = [];

        if (partNameAr) {
            orConditions.push({ partNameAr });
        }
        if (partNameEn) {
            orConditions.push({ partNameEn });
        }

        if (orConditions.length === 0) {
            return;
        }

        const query: Record<string, unknown> = { $or: orConditions };
        if (excludeId) {
            query._id = { $ne: excludeId };
        }

        const existing = await this.PartModel.findOne(query).select('_id').lean().exec();
        if (existing) {
            throw new ConflictException(msg.partAlreadyExists);
        }
    }

    /**
        * Formats sanitized part response object.
    */
    private formatPart(part: Part) {
        return {
            id: part._id.toString(),
            partNameAr: part.partNameAr,
            partNameEn: part.partNameEn,
            color: part.color ?? null,
            order: part.order ?? 1,
            updatedAt: (part as unknown as { updatedAt?: Date }).updatedAt ?? null,
        };
    }
}