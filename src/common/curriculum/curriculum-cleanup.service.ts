import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Part } from '../../parts/schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { Day } from '../../days/schemas/day.schema.js';
import { Phase } from '../../phases/schemas/phase.schema.js';
import { Step } from '../../steps/schemas/step.schema.js';
import { UserProgress } from '../../journey/schemas/user-progress.schema.js';

export interface CascadeDeletedCounts {
    units?: number;
    lessons?: number;
    days?: number;
    phases?: number;
    steps?: number;
}

interface DeleteTargets {
    partIds?: Types.ObjectId[];
    unitIds?: Types.ObjectId[];
    lessonIds?: Types.ObjectId[];
    dayIds?: Types.ObjectId[];
    phaseIds?: Types.ObjectId[];
    stepIds?: Types.ObjectId[];
}

@Injectable()
export class CurriculumCleanupService {
    constructor(
        @InjectModel(Part.name) private readonly partModel: Model<Part>,
        @InjectModel(Unit.name) private readonly unitModel: Model<Unit>,
        @InjectModel(Lesson.name) private readonly lessonModel: Model<Lesson>,
        @InjectModel(Day.name) private readonly dayModel: Model<Day>,
        @InjectModel(Phase.name) private readonly phaseModel: Model<Phase>,
        @InjectModel(Step.name) private readonly stepModel: Model<Step>,
        @InjectModel(UserProgress.name) private readonly userProgressModel: Model<UserProgress>,
    ) { }

    async deleteFromPart(partId: Types.ObjectId): Promise<CascadeDeletedCounts> {
        const unitIds = await this.findIds(this.unitModel, { partId });
        const descendants = await this.collectFromUnitIds(unitIds);

        await this.executeDeleteAndCleanup({
            partIds: [partId],
            unitIds,
            ...descendants,
        });

        return {
            units: unitIds.length,
            lessons: descendants.lessonIds.length,
            days: descendants.dayIds.length,
            phases: descendants.phaseIds.length,
            steps: descendants.stepIds.length,
        };
    }

    async deleteFromUnit(unitId: Types.ObjectId): Promise<CascadeDeletedCounts> {
        const descendants = await this.collectFromUnitIds([unitId]);

        await this.executeDeleteAndCleanup({
            unitIds: [unitId],
            ...descendants,
        });

        return {
            lessons: descendants.lessonIds.length,
            days: descendants.dayIds.length,
            phases: descendants.phaseIds.length,
            steps: descendants.stepIds.length,
        };
    }

    async deleteFromLesson(lessonId: Types.ObjectId): Promise<CascadeDeletedCounts> {
        const descendants = await this.collectFromLessonIds([lessonId]);

        await this.executeDeleteAndCleanup({
            lessonIds: [lessonId],
            ...descendants,
        });

        return {
            days: descendants.dayIds.length,
            phases: descendants.phaseIds.length,
            steps: descendants.stepIds.length,
        };
    }

    async deleteFromDay(dayId: Types.ObjectId): Promise<CascadeDeletedCounts> {
        const descendants = await this.collectFromDayIds([dayId]);

        await this.executeDeleteAndCleanup({
            dayIds: [dayId],
            ...descendants,
        });

        return {
            phases: descendants.phaseIds.length,
            steps: descendants.stepIds.length,
        };
    }

    async deleteFromPhase(phaseId: Types.ObjectId): Promise<CascadeDeletedCounts> {
        const stepIds = await this.findIds(this.stepModel, { phaseId });

        await this.executeDeleteAndCleanup({
            phaseIds: [phaseId],
            stepIds,
        });

        return {
            steps: stepIds.length,
        };
    }

    async deleteFromStep(stepId: Types.ObjectId): Promise<void> {
        await this.executeDeleteAndCleanup({
            stepIds: [stepId],
        });
    }

    private async collectFromUnitIds(unitIds: Types.ObjectId[]) {
        const lessonIds = unitIds.length
            ? await this.findIds(this.lessonModel, { unitId: { $in: unitIds } })
            : [];
        const rest = await this.collectFromLessonIds(lessonIds);
        return { lessonIds, ...rest };
    }

    private async collectFromLessonIds(lessonIds: Types.ObjectId[]) {
        const dayIds = lessonIds.length
            ? await this.findIds(this.dayModel, { lessonId: { $in: lessonIds } })
            : [];
        const rest = await this.collectFromDayIds(dayIds);
        return { dayIds, ...rest };
    }

    private async collectFromDayIds(dayIds: Types.ObjectId[]) {
        const phaseIds = dayIds.length
            ? await this.findIds(this.phaseModel, { dayId: { $in: dayIds } })
            : [];
        const stepIds = phaseIds.length
            ? await this.findIds(this.stepModel, { phaseId: { $in: phaseIds } })
            : [];
        return { phaseIds, stepIds };
    }

    private async findIds<T>(
        model: Model<T>,
        filter: Record<string, unknown>,
    ): Promise<Types.ObjectId[]> {
        const docs = await model.find(filter).select('_id').lean().exec();
        return docs.map((doc: any) => doc._id as Types.ObjectId);
    }

    private async executeDeleteAndCleanup(targets: DeleteTargets): Promise<void> {
        const {
            partIds = [],
            unitIds = [],
            lessonIds = [],
            dayIds = [],
            phaseIds = [],
            stepIds = [],
        } = targets;

        // Delete bottom-up from leaves to root
        const deleteOps: Promise<unknown>[] = [];
        if (stepIds.length) {
            deleteOps.push(this.stepModel.deleteMany({ _id: { $in: stepIds } }).exec());
        }
        if (phaseIds.length) {
            deleteOps.push(this.phaseModel.deleteMany({ _id: { $in: phaseIds } }).exec());
        }
        if (dayIds.length) {
            deleteOps.push(this.dayModel.deleteMany({ _id: { $in: dayIds } }).exec());
        }
        if (lessonIds.length) {
            deleteOps.push(this.lessonModel.deleteMany({ _id: { $in: lessonIds } }).exec());
        }
        if (unitIds.length) {
            deleteOps.push(this.unitModel.deleteMany({ _id: { $in: unitIds } }).exec());
        }
        if (partIds.length) {
            deleteOps.push(this.partModel.deleteMany({ _id: { $in: partIds } }).exec());
        }

        await Promise.all(deleteOps);

        // Clean up UserProgress references (completed arrays & current pointers)
        const pullOps: Record<string, unknown> = {};
        const pointerClears: Array<Promise<unknown>> = [];

        if (partIds.length) {
            pullOps.completedPartIds = { $in: partIds };
            pointerClears.push(
                this.userProgressModel.updateMany(
                    { currentPartId: { $in: partIds } },
                    { $set: { currentPartId: null } },
                ).exec(),
            );
        }
        if (unitIds.length) {
            pullOps.completedUnitIds = { $in: unitIds };
            pointerClears.push(
                this.userProgressModel.updateMany(
                    { currentUnitId: { $in: unitIds } },
                    { $set: { currentUnitId: null } },
                ).exec(),
            );
        }
        if (lessonIds.length) {
            pullOps.completedLessonIds = { $in: lessonIds };
            pointerClears.push(
                this.userProgressModel.updateMany(
                    { currentLessonId: { $in: lessonIds } },
                    { $set: { currentLessonId: null } },
                ).exec(),
            );
        }
        if (dayIds.length) {
            pullOps.completedDayIds = { $in: dayIds };
            pointerClears.push(
                this.userProgressModel.updateMany(
                    { currentDayId: { $in: dayIds } },
                    { $set: { currentDayId: null } },
                ).exec(),
            );
        }
        if (phaseIds.length) {
            pullOps.completedPhaseIds = { $in: phaseIds };
            pointerClears.push(
                this.userProgressModel.updateMany(
                    { currentPhaseId: { $in: phaseIds } },
                    { $set: { currentPhaseId: null } },
                ).exec(),
            );
        }
        if (stepIds.length) {
            pullOps.completedStepIds = { $in: stepIds };
            pointerClears.push(
                this.userProgressModel.updateMany(
                    { currentStepId: { $in: stepIds } },
                    { $set: { currentStepId: null } },
                ).exec(),
            );
        }

        if (Object.keys(pullOps).length > 0) {
            await Promise.all([
                this.userProgressModel.updateMany({}, { $pull: pullOps }).exec(),
                ...pointerClears,
            ]);
        }
    }
}
