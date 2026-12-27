import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Day, DaySchema } from './schemas/day.schema.js';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { Unit, UnitSchema } from '../units/schemas/unit.schema.js';
import { Step, StepSchema } from '../steps/schemas/step.schema.js';
import { DayService } from './services/day.service.js';
import { DayController } from './controllers/day.controller.js';
import { CurriculumCleanupModule } from '../common/curriculum/curriculum-cleanup.module.js';
import { StorageModule } from '../storage/storage.module.js';

@Module({
    imports: [
        CurriculumCleanupModule,
        StorageModule,
        MongooseModule.forFeature([
            { name: Day.name, schema: DaySchema },
            { name: Lesson.name, schema: LessonSchema },
            { name: Part.name, schema: PartSchema },
            { name: Unit.name, schema: UnitSchema },
            { name: Step.name, schema: StepSchema },
        ]),
    ],
    controllers: [DayController],
    providers: [DayService],
    exports: [DayService],
})
export class DayModule { }
