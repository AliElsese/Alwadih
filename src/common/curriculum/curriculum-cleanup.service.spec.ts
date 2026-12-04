import { describe, it, expect, vi } from 'vitest';
import { Types } from 'mongoose';
import { CurriculumCleanupService } from './curriculum-cleanup.service.js';

function createFindIdsMock(ids: Types.ObjectId[]) {
    return {
        select: vi.fn().mockReturnValue({
            lean: vi.fn().mockReturnValue({
                exec: vi.fn().mockResolvedValue(ids.map((_id) => ({ _id }))),
            }),
        }),
    };
}

function createDeleteOrUpdateMock() {
    return {
        exec: vi.fn().mockResolvedValue({ deletedCount: 1, modifiedCount: 1 }),
    };
}

describe('CurriculumCleanupService', () => {
    it('cascades deletion from a Part down to Steps and cleans UserProgress', async () => {
        const partId = new Types.ObjectId();
        const unitId = new Types.ObjectId();
        const lessonId = new Types.ObjectId();
        const dayId = new Types.ObjectId();
        const phaseId = new Types.ObjectId();
        const stepId = new Types.ObjectId();

        const partModel: any = { deleteMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()) };
        const unitModel: any = {
            find: vi.fn().mockReturnValue(createFindIdsMock([unitId])),
            deleteMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()),
        };
        const lessonModel: any = {
            find: vi.fn().mockReturnValue(createFindIdsMock([lessonId])),
            deleteMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()),
        };
        const dayModel: any = {
            find: vi.fn().mockReturnValue(createFindIdsMock([dayId])),
            deleteMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()),
        };
        const phaseModel: any = {
            find: vi.fn().mockReturnValue(createFindIdsMock([phaseId])),
            deleteMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()),
        };
        const stepModel: any = {
            find: vi.fn().mockReturnValue(createFindIdsMock([stepId])),
            deleteMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()),
        };
        const userProgressModel: any = {
            updateMany: vi.fn().mockReturnValue(createDeleteOrUpdateMock()),
        };

        const service = new CurriculumCleanupService(
            partModel,
            unitModel,
            lessonModel,
            dayModel,
            phaseModel,
            stepModel,
            userProgressModel,
        );

        const counts = await service.deleteFromPart(partId);

        expect(counts).toEqual({
            units: 1,
            lessons: 1,
            days: 1,
            phases: 1,
            steps: 1,
        });

        expect(stepModel.deleteMany).toHaveBeenCalledWith({ _id: { $in: [stepId] } });
        expect(phaseModel.deleteMany).toHaveBeenCalledWith({ _id: { $in: [phaseId] } });
        expect(dayModel.deleteMany).toHaveBeenCalledWith({ _id: { $in: [dayId] } });
        expect(lessonModel.deleteMany).toHaveBeenCalledWith({ _id: { $in: [lessonId] } });
        expect(unitModel.deleteMany).toHaveBeenCalledWith({ _id: { $in: [unitId] } });
        expect(partModel.deleteMany).toHaveBeenCalledWith({ _id: { $in: [partId] } });
        expect(userProgressModel.updateMany).toHaveBeenCalled();
    });
});
