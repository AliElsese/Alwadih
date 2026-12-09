import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LessonController } from './controllers/lesson.controller.js';
import { LessonService } from './services/lesson.service.js';
import { Lesson, LessonSchema } from './schemas/lesson.schema.js';
import { Unit, UnitSchema } from '../units/schemas/unit.schema.js';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { Day, DaySchema } from '../days/schemas/day.schema.js';
import { CurriculumCleanupModule } from '../common/curriculum/curriculum-cleanup.module.js';

@Module({
    imports: [
        CurriculumCleanupModule,
        MongooseModule.forFeature([
            {
                name: Lesson.name,
                schema: LessonSchema,
            },
            {
                name: Unit.name,
                schema: UnitSchema,
            },
            {
                name: Part.name,
                schema: PartSchema,
            },
            {
                name: Day.name,
                schema: DaySchema,
            },
        ]),
    ],
    controllers: [LessonController],
    providers: [LessonService],
})

export class LessonModule { }