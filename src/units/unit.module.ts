import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UnitController } from './controllers/unit.controller.js';
import { UnitService } from './services/unit.service.js';
import { Unit, UnitSchema } from './schemas/unit.schema.js';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { Day, DaySchema } from '../days/schemas/day.schema.js';
import { CurriculumCleanupModule } from '../common/curriculum/curriculum-cleanup.module.js';

@Module({
    imports: [
        CurriculumCleanupModule,
        MongooseModule.forFeature([
            {
                name: Unit.name,
                schema: UnitSchema,
            },
            {
                name: Part.name,
                schema: PartSchema,
            },
            {
                name: Lesson.name,
                schema: LessonSchema,
            },
            {
                name: Day.name,
                schema: DaySchema,
            },
        ]),
    ],
    controllers: [UnitController],
    providers: [UnitService],
})

export class UnitModule { }