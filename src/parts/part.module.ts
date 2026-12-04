import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PartController } from './controllers/part.controller.js';
import { PartService } from './services/part.service.js';
import { Part, PartSchema } from './schemas/part.schema.js';
import { Unit, UnitSchema } from '../units/schemas/unit.schema.js';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { CurriculumCleanupModule } from '../common/curriculum/curriculum-cleanup.module.js';

@Module({
    imports: [
        CurriculumCleanupModule,
        MongooseModule.forFeature([
            {
                name: Part.name,
                schema: PartSchema,
            },
            {
                name: Unit.name,
                schema: UnitSchema,
            },
            {
                name: Lesson.name,
                schema: LessonSchema,
            },
        ]),
    ],
    controllers: [PartController],
    providers: [PartService],
})
export class PartModule { }