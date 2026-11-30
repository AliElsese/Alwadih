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

export async function seedDay1Journey() {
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

    // 1. Get Lesson: قاعدة الكسر
    const lesson = await LessonModel.findOne({ nameAr: 'قاعدة الكسر' });
    if (!lesson) {
        throw new Error('Lesson "قاعدة الكسر" not found. Please ensure curriculum is seeded first.');
    }
    console.log(`[Found Lesson]: ${lesson.nameAr} (${lesson._id})`);

    console.log('\n--- Seeding Day 1 (اليوم الأول) ---');

    // 2. Upsert Day 1 with the updated schema (including hintAr, hintEn)
    const day1Data = {
        nameAr: 'اليوم الأول',
        nameEn: 'Day 1',
        hintAr: 'الكسرة بتقول "شد أسنانك تحت" !',
        hintEn: 'Kasrah says: pull your teeth down!',
        headerTextAr: 'بِ',
        headerTextEn: 'Bi',
        purpose: 'تدريب على تهجي الكلمات',
        expectedTime: 15,
        lessonId: lesson._id,
    };

    const day1 = await DayModel.findOneAndUpdate(
        { nameAr: day1Data.nameAr, lessonId: lesson._id },
        day1Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Day 1]: ${day1.nameAr} - ID: ${day1._id}`);

    // 3. Upsert Phases for Day 1 (التعلم، الأمثلة، التدريب)
    const phase1Data = {
        type: PhaseType.LEARNING,
        descriptionAr: 'تعرف على القاعدة الجديدة',
        descriptionEn: 'Learn the new rule',
        dayId: day1._id,
    };
    const phase1 = await PhaseModel.findOneAndUpdate(
        { type: phase1Data.type, dayId: day1._id },
        phase1Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Phase 1 - التعلم]: ID: ${phase1._id}`);

    const phase2Data = {
        type: PhaseType.EXAMPLES,
        descriptionAr: 'استمع للنطق الصحيح وكرّره',
        descriptionEn: 'Listen to correct pronunciation and repeat',
        dayId: day1._id,
    };
    const phase2 = await PhaseModel.findOneAndUpdate(
        { type: phase2Data.type, dayId: day1._id },
        phase2Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Phase 2 - الأمثلة]: ID: ${phase2._id}`);

    const phase3Data = {
        type: PhaseType.TRAINING,
        descriptionAr: 'تفاعل مع الحروف والحركات',
        descriptionEn: 'Interact with letters and vowels',
        dayId: day1._id,
    };
    const phase3 = await PhaseModel.findOneAndUpdate(
        { type: phase3Data.type, dayId: day1._id },
        phase3Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Phase 3 - التدريب]: ID: ${phase3._id}`);

    // Delete existing steps for these phases to ensure clean synchronization
    await StepModel.deleteMany({ phaseId: { $in: [phase1._id, phase2._id, phase3._id] } });

    // 4. Step 1: GRID-5 (Image 2 - Phase 1: التعلم)
    const step1Letters = [
        'إِ', 'بِ', 'جِ', 'دِ', 'هِـ',
        'وِ', 'زِ', 'حِ', 'طِ', 'يِ',
        'كِ', 'لِ', 'مِ', 'نِ', 'سِ',
        'عِ', 'فِ', 'صِ', 'قِ', 'رِ',
        'شِ', 'تِ', 'ثِ', 'خِ', 'ذِ',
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

    // 5. Step 2: LETTER-FORMS-WORD-BUILDER (Image 3 - Phase 2: الأمثلة)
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

    // 6. Step 3: GRID-2 (Image 4 - Phase 3: التدريب 1)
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

    // 7. Step 4: GRID-4 (Image 5 - Phase 3: التدريب 2)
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

    // 8. Step 5: GRID-4 (Image 6 - Phase 3: التدريب 3)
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

    // =========================================================================
    // --- Seeding Day 1 for Lesson: قاعدة المد بالألف (Unit: المدود) ---
    // =========================================================================
    console.log('\n--- Seeding Day 1 for Lesson: قاعدة المد بالألف ---');
    const maddAlifLesson = await LessonModel.findOne({ nameAr: 'قاعدة المد بالألف' });
    if (!maddAlifLesson) {
        throw new Error('Lesson "قاعدة المد بالألف" not found.');
    }
    console.log(`[Found Lesson]: ${maddAlifLesson.nameAr} (${maddAlifLesson._id})`);

    const maddDay1Data = {
        nameAr: 'اليوم الأول',
        nameEn: 'Day 1',
        hintAr: 'المد: إطالة الصوت بأحد أحرف المد',
        hintEn: 'Madd: prolonging the sound with one of the letters of Madd',
        headerTextAr: 'بَا',
        headerTextEn: 'Baa',
        purpose: 'التفريق بين الصوت القصير والطويل',
        expectedTime: 15,
        lessonId: maddAlifLesson._id,
    };
    const maddDay1 = await DayModel.findOneAndUpdate(
        { nameAr: maddDay1Data.nameAr, lessonId: maddAlifLesson._id },
        maddDay1Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Alif Madd Day 1]: ID: ${maddDay1._id}`);

    // Phase 1 (التعلم)
    const maddPhase1Data = {
        type: PhaseType.LEARNING,
        descriptionAr: 'تعرف على القاعدة الجديدة',
        descriptionEn: 'Learn the new rule',
        dayId: maddDay1._id,
    };
    const maddPhase1 = await PhaseModel.findOneAndUpdate(
        { type: maddPhase1Data.type, dayId: maddDay1._id },
        maddPhase1Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Alif Madd Phase 1 - التعلم]: ID: ${maddPhase1._id}`);

    // Phase 2 (الأمثلة)
    const maddPhase2Data = {
        type: PhaseType.EXAMPLES,
        descriptionAr: 'استمع للنطق الصحيح وكرّره',
        descriptionEn: 'Listen to correct pronunciation and repeat',
        dayId: maddDay1._id,
    };
    const maddPhase2 = await PhaseModel.findOneAndUpdate(
        { type: maddPhase2Data.type, dayId: maddDay1._id },
        maddPhase2Data,
        { upsert: true, returnDocument: 'after' },
    );
    console.log(`[Alif Madd Phase 2 - الأمثلة]: ID: ${maddPhase2._id}`);

    // Delete existing steps for these phases
    await StepModel.deleteMany({ phaseId: { $in: [maddPhase1._id, maddPhase2._id] } });

    // Step 1: RULE-EXPLANATION-TRANSFORMATION (Image 2 - Phase 1: التعلم)
    const maddStep1 = await StepModel.create({
        descriptionAr: 'استمع، ولاحظ كيف يطول الصوت مع ألف المد.',
        descriptionEn: 'Listen, and observe how sound lengthens with Alif Madd.',
        type: 'rule_explanation',
        layoutType: StepLayoutType.RULE_EXPLANATION_TRANSFORMATION,
        data: {
            title: 'قاعدة المد بالألف',
            rule: {
                title: 'المد',
                definition: 'هو إطالة الصوت بأحد أحرف المد',
                letters: [
                    { text: 'ا', isActive: true },
                    { text: 'ى', isActive: false },
                    { text: 'و', isActive: false },
                ],
            },
            conditions: {
                title: 'شروط المد بالألف',
                items: [
                    'خالي من الحركات',
                    'يسبقه حرف مفتوح',
                    'لا يأتي ألف المد في أول الكلام لأنه حرف ساكن والعرب لا تبدأ بالساكن',
                ],
            },
            quickPairs: [
                { short: 'أَ', long: 'ءَا', audioUrl: 'https://cdn.alwadih.com/audio/pairs/hamza.mp3' },
                { short: 'بَ', long: 'بَا', audioUrl: 'https://cdn.alwadih.com/audio/pairs/baa.mp3' },
                { short: 'تَ', long: 'تَا', audioUrl: 'https://cdn.alwadih.com/audio/pairs/taa.mp3' },
                { short: 'ثَ', long: 'ثَا', audioUrl: 'https://cdn.alwadih.com/audio/pairs/thaa.mp3' },
                { short: 'جَ', long: 'جَا', audioUrl: 'https://cdn.alwadih.com/audio/pairs/jeem.mp3' },
                { short: 'حَ', long: 'حَا', audioUrl: 'https://cdn.alwadih.com/audio/pairs/haa.mp3' },
            ],
            transformationTable: [
                { shortSound: 'ءَ أَنَا', maddLetter: 'ا', longSound: 'ءَا', audioUrl: 'https://cdn.alwadih.com/audio/transformation/ana.mp3' },
                { shortSound: 'ءَ أَدْعُو', maddLetter: 'ا', longSound: 'ءَا', audioUrl: 'https://cdn.alwadih.com/audio/transformation/ad3oo.mp3' },
                { shortSound: 'بَ', maddLetter: 'ا', longSound: 'بَا', audioUrl: 'https://cdn.alwadih.com/audio/transformation/ba.mp3' },
                { shortSound: 'تَ', maddLetter: 'ا', longSound: 'تَا', audioUrl: 'https://cdn.alwadih.com/audio/transformation/ta.mp3' },
                { shortSound: 'ثَ', maddLetter: 'ا', longSound: 'ثَا', audioUrl: 'https://cdn.alwadih.com/audio/transformation/tha.mp3' },
            ],
        },
        phaseId: maddPhase1._id,
    });
    console.log(`[Alif Madd Step 1 - RULE-EXPLANATION-TRANSFORMATION]: ${maddStep1._id}`);

    // Step 2: PHONICS-EQUATIONS (Image 3 - Phase 2: الأمثلة - الكلمات)
    const maddStep2 = await StepModel.create({
        descriptionAr: 'اقرأ، ولاحظ الفرق بين الصوت القصير والصوت الطويل.',
        descriptionEn: 'Read, and notice the difference between short and long sounds.',
        type: 'word_equations',
        layoutType: StepLayoutType.PHONICS_EQUATIONS,
        data: {
            title: 'أمثلة الكلمات',
            category: 'words',
            items: [
                {
                    parts: [
                        { text: 'ءَ', isHighlighted: false },
                        { text: 'ا', isHighlighted: false },
                        { text: 'خَرَ', isHighlighted: true },
                    ],
                    result: 'ءَاخَرَ',
                    audioUrl: 'https://cdn.alwadih.com/audio/words/aakhara.mp3',
                },
                {
                    parts: [
                        { text: 'ءَ', isHighlighted: false },
                        { text: 'ا', isHighlighted: false },
                        { text: 'يَاتُ', isHighlighted: true },
                    ],
                    result: 'ءَايَاتُ',
                    audioUrl: 'https://cdn.alwadih.com/audio/words/aayaatu.mp3',
                },
                {
                    parts: [
                        { text: 'ءَا', isHighlighted: false },
                        { text: 'مَنَ', isHighlighted: false },
                    ],
                    result: 'ءَامَنَ',
                    audioUrl: 'https://cdn.alwadih.com/audio/words/aamana.mp3',
                },
                {
                    parts: [
                        { text: 'ءَا', isHighlighted: false },
                        { text: 'لِ', isHighlighted: false },
                    ],
                    result: 'ءَالَ',
                    audioUrl: 'https://cdn.alwadih.com/audio/words/aala.mp3',
                },
            ],
        },
        phaseId: maddPhase2._id,
    });
    console.log(`[Alif Madd Step 2 - PHONICS-EQUATIONS]: ${maddStep2._id}`);

    // Step 3: SENTENCE-LIST (Image 4 - Phase 2: الأمثلة - الجُمل)
    const maddStep3 = await StepModel.create({
        descriptionAr: 'اضغط على الكلمة لتسمعها، ثم ردّدها.',
        descriptionEn: 'Tap the word to listen, then repeat it.',
        type: 'quranic_sentences',
        layoutType: StepLayoutType.SENTENCE_LIST,
        data: {
            title: 'أمثلة الجُمل',
            category: 'sentences',
            items: [
                {
                    text: 'تَابَ وَ آمَنَ وَ عَمِلَ',
                    reference: 'الفرقان - 70',
                    audioUrl: 'https://cdn.alwadih.com/audio/sentences/furqan_70.mp3',
                },
                {
                    text: 'وَ ثُلَثَ وَ رُبُعَ',
                    reference: 'النساء - 3',
                    audioUrl: 'https://cdn.alwadih.com/audio/sentences/nisaa_3.mp3',
                },
                {
                    text: 'كَمَثَلِ ءَادَمَ',
                    reference: 'آل عمران - 59',
                    audioUrl: 'https://cdn.alwadih.com/audio/sentences/al_imran_59.mp3',
                },
            ],
        },
        phaseId: maddPhase2._id,
    });
    console.log(`[Alif Madd Step 3 - SENTENCE-LIST]: ${maddStep3._id}`);

    // Reset userprogresses to make sure testing Day 1 works instantly without any locks
    const deletedProgress = await UserProgressModel.deleteMany({});
    console.log(`Reset ${deletedProgress.deletedCount} userprogress records to ensure Day 1 is unlocked.`);

    console.log('\n======================================================');
    console.log('✅ Day 1, Phases, and Steps seeded successfully!');
    console.log(`[Lesson 1]: ${lesson.nameAr} (${lesson._id})`);
    console.log(`  Day 1: ${day1.nameAr} (${day1._id})`);
    console.log(`  Phase 1 (التعلم): ${phase1._id} -> Step 1: ${step1._id}`);
    console.log(`  Phase 2 (الأمثلة): ${phase2._id} -> Step 2: ${step2._id}`);
    console.log(`  Phase 3 (التدريب): ${phase3._id} -> Steps 3, 4, 5: ${step3._id}, ${step4._id}, ${step5._id}`);
    console.log('------------------------------------------------------');
    console.log(`[Lesson 2]: ${maddAlifLesson.nameAr} (${maddAlifLesson._id})`);
    console.log(`  Day 1: ${maddDay1.nameAr} (${maddDay1._id})`);
    console.log(`  Phase 1 (التعلم): ${maddPhase1._id} -> Step 1 (RULE-EXPLANATION-TRANSFORMATION): ${maddStep1._id}`);
    console.log(`  Phase 2 (الأمثلة): ${maddPhase2._id} -> Step 2 (PHONICS-EQUATIONS): ${maddStep2._id}, Step 3 (SENTENCE-LIST): ${maddStep3._id}`);
    console.log('======================================================\n');

    await mongoose.disconnect();
    console.log('MongoDB connection closed.');
}

// Execute when run directly
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes('seed')) {
    seedDay1Journey().catch((err) => {
        console.error('Seeding error:', err);
        process.exit(1);
    });
}
