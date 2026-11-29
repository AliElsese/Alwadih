import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { Unit, UnitSchema } from '../units/schemas/unit.schema.js';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { Day, DaySchema } from '../days/schemas/day.schema.js';
import { Phase, PhaseSchema } from '../phases/schemas/phase.schema.js';
import { Step, StepSchema } from '../steps/schemas/step.schema.js';
import { UserProgress, UserProgressSchema } from '../journey/schemas/user-progress.schema.js';

function getMongoUri(): string {
    if (process.env.MONGO_URL) {
        return process.env.MONGO_URL;
    }
    try {
        const envPath = path.resolve(process.cwd(), '.env');
        if (fs.existsSync(envPath)) {
            const envContent = fs.readFileSync(envPath, 'utf-8');
            for (const line of envContent.split('\n')) {
                const trimmed = line.trim();
                if (trimmed.startsWith('MONGO_URL')) {
                    const match = trimmed.match(/^MONGO_URL\s*=\s*["']?([^"']+)["']?/);
                    if (match && match[1]) {
                        return match[1].trim();
                    }
                }
            }
        }
    } catch (err) {
        console.warn('Could not read .env file directly:', err);
    }
    throw new Error('MONGO_URL is not set in environment or .env file');
}

export async function resetAndSeedCurriculum() {
    const mongoUri = getMongoUri();
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected successfully to MongoDB.');

    const PartModel = mongoose.model<Part>(Part.name, PartSchema);
    const UnitModel = mongoose.model<Unit>(Unit.name, UnitSchema);
    const LessonModel = mongoose.model<Lesson>(Lesson.name, LessonSchema);
    const DayModel = mongoose.model<Day>(Day.name, DaySchema);
    const PhaseModel = mongoose.model<Phase>(Phase.name, PhaseSchema);
    const StepModel = mongoose.model<Step>(Step.name, StepSchema);
    const UserProgressModel = mongoose.model<UserProgress>(UserProgress.name, UserProgressSchema);

    console.log('\n--- Clearing educational collections from DB ---');
    const [delSteps, delPhases, delDays, delLessons, delUnits, delParts, delProgress] = await Promise.all([
        StepModel.deleteMany({}),
        PhaseModel.deleteMany({}),
        DayModel.deleteMany({}),
        LessonModel.deleteMany({}),
        UnitModel.deleteMany({}),
        PartModel.deleteMany({}),
        UserProgressModel.deleteMany({}),
    ]);

    console.log(`Deleted ${delSteps.deletedCount} steps`);
    console.log(`Deleted ${delPhases.deletedCount} phases`);
    console.log(`Deleted ${delDays.deletedCount} days`);
    console.log(`Deleted ${delLessons.deletedCount} lessons`);
    console.log(`Deleted ${delUnits.deletedCount} units`);
    console.log(`Deleted ${delParts.deletedCount} parts`);
    console.log(`Deleted ${delProgress.deletedCount} userprogress records`);

    console.log('\n--- 1. Seeding Parts ---');
    const part1 = await PartModel.create({
        partNameAr: 'الجزء الأول',
        partNameEn: 'Part 1',
    });
    console.log(`[Created Part 1]: ${part1.partNameAr} (${part1._id})`);

    const part2 = await PartModel.create({
        partNameAr: 'الجزء الثاني',
        partNameEn: 'Part 2',
    });
    console.log(`[Created Part 2]: ${part2.partNameAr} (${part2._id})`);

    console.log('\n--- 2. Seeding Units for Part 1 ---');
    const unit1 = await UnitModel.create({
        nameAr: 'الحركات',
        nameEn: 'Vowels',
        labelAr: 'الجزء الأول - 3 دروس',
        labelEn: 'Part 1 - 3 Lessons',
        partId: part1._id,
        isPublished: true,
    });
    console.log(`[Created Unit 1 - الحركات]: (${unit1._id})`);

    const unit2 = await UnitModel.create({
        nameAr: 'المدود',
        nameEn: 'Madd Letters',
        labelAr: 'الجزء الأول - 3 دروس',
        labelEn: 'Part 1 - 3 Lessons',
        partId: part1._id,
        isPublished: true,
    });
    console.log(`[Created Unit 2 - المدود]: (${unit2._id})`);

    console.log('\n--- 3. Seeding Lessons ---');
    // Unit 1 Lessons
    const lesson1 = await LessonModel.create({
        nameAr: 'قاعدة الكسر',
        nameEn: 'Kasrah Rule',
        days: 10,
        unitId: unit1._id,
    });
    console.log(`[Created Lesson 1 - قاعدة الكسر]: (${lesson1._id})`);

    const lesson2 = await LessonModel.create({
        nameAr: 'قاعدة الفتح',
        nameEn: 'Fathah Rule',
        days: 10,
        unitId: unit1._id,
    });
    console.log(`[Created Lesson 2 - قاعدة الفتح]: (${lesson2._id})`);

    // Unit 2 Lessons
    const lesson3 = await LessonModel.create({
        nameAr: 'قاعدة المد بالألف',
        nameEn: 'Madd with Alif Rule',
        days: 10,
        unitId: unit2._id,
    });
    console.log(`[Created Lesson 3 - قاعدة المد بالألف]: (${lesson3._id})`);

    const lesson4 = await LessonModel.create({
        nameAr: 'قاعدة المد بالياء',
        nameEn: 'Madd with Yaa Rule',
        days: 10,
        unitId: unit2._id,
    });
    console.log(`[Created Lesson 4 - قاعدة المد بالياء]: (${lesson4._id})`);

    console.log('\n======================================================');
    console.log('✅ Parts, Units, and Lessons seeded successfully!');
    console.log(`Part 1: ${part1.partNameAr} (ID: ${part1._id})`);
    console.log(`  - Unit 1: ${unit1.nameAr} (ID: ${unit1._id})`);
    console.log(`    - Lesson 1: ${lesson1.nameAr} (ID: ${lesson1._id})`);
    console.log(`    - Lesson 2: ${lesson2.nameAr} (ID: ${lesson2._id})`);
    console.log(`  - Unit 2: ${unit2.nameAr} (ID: ${unit2._id})`);
    console.log(`    - Lesson 3: ${lesson3.nameAr} (ID: ${lesson3._id})`);
    console.log(`    - Lesson 4: ${lesson4.nameAr} (ID: ${lesson4._id})`);
    console.log(`Part 2: ${part2.partNameAr} (ID: ${part2._id})`);
    console.log('======================================================\n');

    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
}

// Execute when run directly
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes('seed')) {
    resetAndSeedCurriculum().catch((err) => {
        console.error('Seeding error:', err);
        process.exit(1);
    });
}
