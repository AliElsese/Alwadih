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
