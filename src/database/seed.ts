import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { Day, DaySchema } from '../days/schemas/day.schema.js';
import { Step, StepSchema } from '../steps/schemas/step.schema.js';
import { PhaseType } from '../days/enums/phase-type.enum.js';
import { DayPattern } from '../days/enums/day-pattern.enum.js';
import { StepLayoutType } from '../steps/enums/step.enum.js';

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

async function seed() {
    const mongoUri = getMongoUri();
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected successfully!');

    const LessonModel = mongoose.model<Lesson>(Lesson.name, LessonSchema);
    const DayModel = mongoose.model<Day>(Day.name, DaySchema);
    const StepModel = mongoose.model<Step>(Step.name, StepSchema);

    const lesson = await LessonModel.findOne().sort({ order: 1, createdAt: 1 }).exec();
    if (!lesson) {
        console.error('No Lesson found in the database. Create a Part, Unit, and Lesson first.');
        await mongoose.disconnect();
        process.exit(1);
    }
    console.log(`[Found Lesson]: ${lesson.nameAr} (${lesson._id.toString()})`);

    const day1Data = {
        nameAr: 'اليوم الأول',
        nameEn: 'Day 1',
        hintAr: 'الكسرة بتقول "شد أسنانك تحت" !',
        hintEn: 'Kasrah says: pull your teeth down!',
        headerTextAr: 'بِ',
        headerTextEn: 'Bi',
        purposeAr: 'تدريب على تهجي الكلمات',
        purposeEn: 'Practice spelling words',
        fromPage: 1,
        toPage: 3,
        pattern: DayPattern.PATTERN_1,
        dayPhases: [PhaseType.LEARNING, PhaseType.EXAMPLES, PhaseType.TRAINING],
        expectedTime: 15,
        isPublished: true,
        lessonId: lesson._id,
        order: 1,
    };

    const day1 = await DayModel.findOneAndUpdate(
        { nameAr: day1Data.nameAr, lessonId: lesson._id },
        day1Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Day 1]: ${day1.nameAr} - ID: ${day1._id.toString()}`);

    await StepModel.deleteMany({ dayId: day1._id });

    const step1 = await StepModel.create({
        layoutType: StepLayoutType.BLOCKS,
        dayId: day1._id,
        phaseType: PhaseType.LEARNING,
        order: 1,
        data: {
            blocks: [
                {
                    layoutType: StepLayoutType.BANNER,
                    data: {
                        descriptionAr: 'اضغط على الحرف للاستماع إلى نطقه الصحيح',
                        descriptionEn: 'Tap the letter to hear its correct pronunciation',
                        type: 'letters_grid',
                    },
                },
                {
                    layoutType: StepLayoutType.GRID_5,
                    data: {
                        items: [
                            { text: 'إِ', audioUrl: 'https://cdn.alwadih.com/audio/kasrah/i.mp3' },
                            { text: 'بِ', audioUrl: 'https://cdn.alwadih.com/audio/kasrah/bi.mp3' },
                            { text: 'تِ', audioUrl: 'https://cdn.alwadih.com/audio/kasrah/ti.mp3' },
                            { text: 'ثِ', audioUrl: 'https://cdn.alwadih.com/audio/kasrah/thi.mp3' },
                            { text: 'جِ', audioUrl: 'https://cdn.alwadih.com/audio/kasrah/ji.mp3' },
                        ],
                    },
                },
            ],
        },
    });
    console.log(`[Step 1 - GRID-5]: ${step1._id.toString()}`);

    await mongoose.disconnect();
    console.log('Seed completed successfully.');
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});
