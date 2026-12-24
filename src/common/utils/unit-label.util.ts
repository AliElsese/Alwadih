import { Model, Types } from 'mongoose';
import { Part } from '../../parts/schemas/part.schema.js';
import { Unit } from '../../units/schemas/unit.schema.js';
import { Lesson } from '../../lessons/schemas/lesson.schema.js';
import { toArabicDigits } from './arabic-digits.util.js';

/**
 * Formats bilingual unit labels from the parent part name and current lesson count.
 */
export function buildUnitLabels(
    partNameAr: string,
    partNameEn: string,
    lessonsCount: number,
): { labelAr: string; labelEn: string } {
    const arWord = lessonsCount >= 3 && lessonsCount <= 10 ? 'دروس' : 'درس';
    const enWord = lessonsCount === 1 ? 'lesson' : 'lessons';

    return {
        labelAr: `${toArabicDigits(partNameAr)} - ${toArabicDigits(lessonsCount)} ${arWord}`,
        labelEn: `${partNameEn} - ${lessonsCount} ${enWord}`,
    };
}

/**
 * Recalculates and persists `labelAr` and `labelEn` for a unit based on its parent part and lesson count.
 */
export async function syncUnitLabels(
    unitModel: Model<Unit>,
    partModel: Model<Part>,
    lessonModel: Model<Lesson>,
    unitId: string | Types.ObjectId,
): Promise<{ labelAr: string; labelEn: string } | null> {
    const unit = await unitModel.findById(unitId).select('partId').lean().exec();
    if (!unit) {
        return null;
    }

    const [part, lessonsCount] = await Promise.all([
        partModel.findById(unit.partId).select('partNameAr partNameEn').lean().exec(),
        lessonModel.countDocuments({ unitId: unit._id }).exec(),
    ]);

    if (!part) {
        return null;
    }

    const labels = buildUnitLabels(part.partNameAr, part.partNameEn, lessonsCount);

    await unitModel.updateOne(
        { _id: unit._id },
        { $set: labels },
    ).exec();

    return labels;
}

/**
 * Batch-recalculates `labelAr` and `labelEn` for all units belonging to a renamed Part
 * using 1 aggregation + 1 bulkWrite instead of 4N queries.
 */
export async function syncUnitLabelsForPart(
    unitModel: Model<Unit>,
    lessonModel: Model<Lesson>,
    partId: string | Types.ObjectId,
    partNameAr: string,
    partNameEn: string,
): Promise<void> {
    const units = await unitModel.find({ partId }).select('_id').lean().exec();
    if (units.length === 0) return;

    const unitIds = units.map((u) => u._id);
    const counts = await lessonModel
        .aggregate<{ _id: Types.ObjectId; count: number }>([
            { $match: { unitId: { $in: unitIds } } },
            { $group: { _id: '$unitId', count: { $sum: 1 } } },
        ])
        .exec();

    const countMap = new Map<string, number>();
    for (const row of counts) {
        countMap.set(row._id.toString(), row.count);
    }

    await unitModel.bulkWrite(
        unitIds.map((unitId) => {
            const labels = buildUnitLabels(partNameAr, partNameEn, countMap.get(unitId.toString()) ?? 0);
            return {
                updateOne: {
                    filter: { _id: unitId },
                    update: { $set: labels },
                },
            };
        }),
    );
}
