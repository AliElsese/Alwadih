import mongoose from 'mongoose';
import * as fs from 'fs';
import * as path from 'path';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { Unit, UnitSchema } from '../units/schemas/unit.schema.js';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { Day, DaySchema } from '../days/schemas/day.schema.js';
import { Phase, PhaseSchema } from '../phases/schemas/phase.schema.js';
import { Step, StepSchema } from '../steps/schemas/step.schema.js';
import { PhaseType } from '../phases/enums/phase.enum.js';
import { StepLayoutType } from '../steps/enums/step.enum.js';

function getMongoUri(): string {
    if (process.env.MONGO_URL) {
        return process.env.MONGO_URL;
    }
    // Fallback: parse .env manually if not populated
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

export async function seedDatabase() {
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

    console.log('\n--- Seeding Day 1 Educational Content (قاعدة الكسر) ---');

    // 1. PART (الجزء الأول)
    const partData = {
        partNameAr: 'الجزء الأول',
        partNameEn: 'Part 1',
    };
    const part = await PartModel.findOneAndUpdate(
        { partNameAr: partData.partNameAr },
        partData,
        { upsert: true, new: true },
    );
    console.log(`[Part]: ${part.partNameAr} (${part._id})`);

    // 2. UNIT (الوحدة الأولى: قاعدة الكسر)
    const unitData = {
        hintAr: 'تعلم قراءة الحروف والكلمات بحركة الكسر وأشكال الحروف',
        hintEn: 'Learn reading letters and words with Kasrah vowel and letter forms',
        labelAr: 'الوحدة الأولى: قاعدة الكسر',
        labelEn: 'Unit 1: Kasrah Rule',
        partId: part._id,
    };
    const unit = await UnitModel.findOneAndUpdate(
        { labelAr: unitData.labelAr, partId: part._id },
        unitData,
        { upsert: true, new: true },
    );
    console.log(`[Unit]: ${unit.labelAr} (${unit._id})`);

    // 3. LESSON (قاعدة الكسر)
    const lessonData = {
        nameAr: 'قاعدة الكسر',
        nameEn: 'Kasrah Rule',
        days: 1,
        unitId: unit._id,
    };
    const lesson = await LessonModel.findOneAndUpdate(
        { nameAr: lessonData.nameAr, unitId: unit._id },
        lessonData,
        { upsert: true, new: true },
    );
    console.log(`[Lesson]: ${lesson.nameAr} (${lesson._id})`);

    // 4. DAY 1 (اليوم الأول)
    const day1Data = {
        nameAr: 'اليوم الأول',
        nameEn: 'Day 1',
        headerTextAr: 'الكسرة بتقول "شد أسنانك تحت" !',
        headerTextEn: 'Kasrah says: pull your teeth down!',
        purpose: 'تدريب على تهجي الكلمات',
        expectedTime: 15,
        lessonId: lesson._id,
    };
    const day1 = await DayModel.findOneAndUpdate(
        { nameAr: day1Data.nameAr, lessonId: lesson._id },
        day1Data,
        { upsert: true, new: true },
    );
    console.log(`[Day 1]: ${day1.nameAr} (ID: ${day1._id})`);

    // 5. PHASES FOR DAY 1 (التعلم، الأمثلة، التدريب)
    const phase1Data = {
        type: PhaseType.LEARNING,
        descriptionAr: 'تعرف على القاعدة الجديدة',
        descriptionEn: 'Learn the new rule',
        dayId: day1._id,
    };
    const phase1 = await PhaseModel.findOneAndUpdate(
        { type: phase1Data.type, dayId: day1._id },
        phase1Data,
        { upsert: true, new: true },
    );
    console.log(`[Phase 1 - التعلم]: ${phase1._id}`);

    const phase2Data = {
        type: PhaseType.EXAMPLES,
        descriptionAr: 'استمع للنطق الصحيح وكرّره',
        descriptionEn: 'Listen to correct pronunciation and repeat',
        dayId: day1._id,
    };
    const phase2 = await PhaseModel.findOneAndUpdate(
        { type: phase2Data.type, dayId: day1._id },
        phase2Data,
        { upsert: true, new: true },
    );
    console.log(`[Phase 2 - الأمثلة]: ${phase2._id}`);

    const phase3Data = {
        type: PhaseType.TRAINING,
        descriptionAr: 'تفاعل مع الحروف والحركات',
        descriptionEn: 'Interact with letters and vowels',
        dayId: day1._id,
    };
    const phase3 = await PhaseModel.findOneAndUpdate(
        { type: phase3Data.type, dayId: day1._id },
        phase3Data,
        { upsert: true, new: true },
    );
    console.log(`[Phase 3 - التدريب]: ${phase3._id}`);

    // Clean existing steps for these phases to ensure exact synchronization
    await StepModel.deleteMany({ phaseId: { $in: [phase1._id, phase2._id, phase3._id] } });

    // 6. STEPS (5 steps matching images 2, 3, 4, 5, 6)
    // ── Step 1: GRID-5 (Image 2 - Phase 1: التعلم) ────────────────────────────
    const step1Letters = [
        // Row 1
        'إِ', 'بِ', 'جِ', 'دِ', 'هِـ',
        // Row 2
        'وِ', 'زِ', 'حِ', 'طِ', 'يِ',
        // Row 3
        'كِ', 'لِ', 'مِ', 'نِ', 'سِ',
        // Row 4
        'عِ', 'فِ', 'صِ', 'قِ', 'رِ',
        // Row 5
        'شِ', 'تِ', 'ثِ', 'خِ', 'ذِ',
        // Row 6
        'ضِ', 'ظِ', 'غِ',
    ];
    const step1 = await StepModel.create({
        descriptionAr: 'قاعدة الكسر - الحروف الهجائية بحركة الكسر',
        descriptionEn: 'Kasrah Rule - Arabic Alphabet with Kasrah',
        type: 'letters_grid',
        layoutType: StepLayoutType.GRID_5,
        data: {
            title: 'قاعدة الكسر',
            items: step1Letters.map((char) => ({
                text: char,
                audioUrl: `https://cdn.alwadih.com/audio/letters/kasrah/${encodeURIComponent(char)}.mp3`,
            })),
        },
        phaseId: phase1._id,
    });
    console.log(`[Step 1 - GRID-5]: ${step1._id}`);

    // ── Step 2: LETTER-FORMS-WORD-BUILDER (Image 3 - Phase 2: الأمثلة) ────────
    const step2 = await StepModel.create({
        descriptionAr: 'تدريب على تهجي الكلمات وأشكال الحروف (الهمزة والباء)',
        descriptionEn: 'Word spelling and letter forms training (Hamza and Baa)',
        type: 'word_builder',
        layoutType: StepLayoutType.LETTER_FORMS_WORD_BUILDER,
        data: {
            title: 'تدريب على تهجي الكلمات',
            sections: [
                {
                    title: 'أشكال الحروف',
                    letterForms: [
                        { text: 'إِ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_kasra.mp3', isTarget: false },
                        { text: 'ـئِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_medial.mp3', isTarget: true },
                        { text: 'ـئـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_nabra.mp3', isTarget: false },
                        { text: 'ـئِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_nabra2.mp3', isTarget: false },
                        { text: 'ـئ', audioUrl: 'https://cdn.alwadih.com/audio/letters/hamza_final.mp3', isTarget: false },
                    ],
                    examples: [
                        {
                            firstLetter: { text: 'يَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ya.mp3' },
                            targetLetter: { text: 'ـشَـ' },
                            blendedPart: { text: 'يَشَـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/yasha.mp3' },
                            remainingLetter: { text: 'إِ' },
                            fullWord: { text: 'يَشَإِ', audioUrl: 'https://cdn.alwadih.com/audio/words/yasha_i.mp3' },
                        },
                        {
                            firstLetter: { text: 'يَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ya.mp3' },
                            targetLetter: { text: 'ـئِـ' },
                            blendedPart: { text: 'يَئِـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/ya_i.mp3' },
                            remainingLetter: { text: 'سَ' },
                            fullWord: { text: 'يَئِسَ', audioUrl: 'https://cdn.alwadih.com/audio/words/ya_isa.mp3' },
                        },
                        {
                            firstLetter: { text: 'نَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/na.mp3' },
                            targetLetter: { text: 'ـبَـ' },
                            blendedPart: { text: 'نَبَـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/naba.mp3' },
                            remainingLetter: { text: 'إِ' },
                            fullWord: { text: 'نَبَإِ', audioUrl: 'https://cdn.alwadih.com/audio/words/naba_i.mp3' },
                        },
                    ],
                },
                {
                    title: 'أشكال الحروف',
                    letterForms: [
                        { text: 'بِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ba_initial.mp3', isTarget: false },
                        { text: 'ـبِـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ba_medial.mp3', isTarget: true },
                        { text: 'ـبِ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ba_final.mp3', isTarget: false },
                    ],
                    examples: [
                        {
                            firstLetter: { text: 'تَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ta.mp3' },
                            targetLetter: { text: 'ـبِـ' },
                            blendedPart: { text: 'تَبِـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/tabi.mp3' },
                            remainingLetter: { text: 'عَ' },
                            fullWord: { text: 'تَبِعَ', audioUrl: 'https://cdn.alwadih.com/audio/words/tabia.mp3' },
                        },
                        {
                            firstLetter: { text: 'حَـ', audioUrl: 'https://cdn.alwadih.com/audio/letters/ha.mp3' },
                            targetLetter: { text: 'ـبِـ' },
                            blendedPart: { text: 'حَبِـ', audioUrl: 'https://cdn.alwadih.com/audio/syllables/habi.mp3' },
                            remainingLetter: { text: 'طَ' },
                            fullWord: { text: 'حَبِطَ', audioUrl: 'https://cdn.alwadih.com/audio/words/habita.mp3' },
                        },
                    ],
                },
            ],
        },
        phaseId: phase2._id,
    });
    console.log(`[Step 2 - LETTER-FORMS-WORD-BUILDER]: ${step2._id}`);

    // ── Step 3: GRID-2 (Image 4 - Phase 3: التدريب 1) ────────────────────────
    const step3Items = [
        { text: 'بِـ', audioUrl: 'https://cdn.alwadih.com/audio/practice/bi_initial.mp3' },
        { text: 'بِكِ / بِقِ', audioUrl: 'https://cdn.alwadih.com/audio/practice/biki_biqi.mp3' },
        { text: 'بِدِ / بِضِ', audioUrl: 'https://cdn.alwadih.com/audio/practice/bidi_bidhi.mp3' },
        { text: 'بِصَ / بِسَ', audioUrl: 'https://cdn.alwadih.com/audio/practice/bisa_bisa2.mp3' },
        { text: 'إِبِ / أَبِ', audioUrl: 'https://cdn.alwadih.com/audio/practice/ibi_abi.mp3' },
        { text: 'إِ / هِـ', audioUrl: 'https://cdn.alwadih.com/audio/practice/i_hi.mp3' },
    ];
    const step3 = await StepModel.create({
        descriptionAr: 'تدريب على الحروف المتشابهة نطقًا أو كتابةً',
        descriptionEn: 'Training on phonetically or visually similar letters',
        type: 'grid_practice',
        layoutType: StepLayoutType.GRID_2,
        data: {
            title: 'تدريب على الحروف المتشابهة',
            subtitle: 'نطقًا أو كتابةً',
            items: step3Items,
        },
        phaseId: phase3._id,
    });
    console.log(`[Step 3 - GRID-2]: ${step3._id}`);

    // ── Step 4: GRID-4 (Image 5 - Phase 3: التدريب 2) ────────────────────────
    const step4Items = [
        'إِخَ', 'إِصَ', 'إِضَ', 'إِغَ',
        'إِطَ', 'إِقَ', 'إِظَ', 'إِرَ',
        'بِخَ', 'بِصَ', 'بِضَ', 'بِغَ',
        'بِطَ', 'بِقَ', 'بِظَ', 'بِرَ',
    ];
    const step4 = await StepModel.create({
        descriptionAr: 'تدريب على الحروف المرققة مع الحروف المفخمة',
        descriptionEn: 'Training on light vs heavy letters',
        type: 'grid_practice',
        layoutType: StepLayoutType.GRID_4,
        data: {
            title: 'تدريب على الحروف المرققة مع الحروف المفخمة',
            items: step4Items.map((text) => ({
                text,
                audioUrl: `https://cdn.alwadih.com/audio/practice/tarqeeq_tafkheem/${encodeURIComponent(text)}.mp3`,
            })),
        },
        phaseId: phase3._id,
    });
    console.log(`[Step 4 - GRID-4]: ${step4._id}`);

    // ── Step 5: GRID-4 (Image 6 - Phase 3: التدريب 3) ────────────────────────
    const step5Items = [
        'وَ', 'لَ', 'ئِـ', 'نَ',
        'لَ', 'حَـ', 'بِـ', 'طَ',
        'لَ', 'لَ', 'بِـ', 'ثَ',
    ];
    const step5 = await StepModel.create({
        descriptionAr: 'تدريب القراءة السريعة',
        descriptionEn: 'Speed reading training',
        type: 'speed_reading',
        layoutType: StepLayoutType.GRID_4,
        data: {
            title: 'تدريب القراءة السريعة',
            items: step5Items.map((text) => ({
                text,
                audioUrl: `https://cdn.alwadih.com/audio/speed_reading/${encodeURIComponent(text)}.mp3`,
            })),
        },
        phaseId: phase3._id,
    });
    console.log(`[Step 5 - GRID-4]: ${step5._id}`);

    console.log('\n======================================================');
    console.log(`✅ Day 1 ID (استخدم هذا المعرف في الـ API): ${day1._id}`);
    console.log('======================================================\n');

    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
}

// Execute when run directly
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes('seed')) {
    seedDatabase().catch((err) => {
        console.error('Seeding error:', err);
        process.exit(1);
    });
}