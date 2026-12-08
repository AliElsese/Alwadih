import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Step, StepSchema } from './schemas/step.schema.js';
import { Phase, PhaseSchema } from '../phases/schemas/phase.schema.js';
import { Day, DaySchema } from '../days/schemas/day.schema.js';
import { StepService } from './services/step.service.js';
import { StepController } from './controllers/step.controller.js';
import { CurriculumCleanupModule } from '../common/curriculum/curriculum-cleanup.module.js';

@Module({
    imports: [
        CurriculumCleanupModule,
        MongooseModule.forFeature([
            { name: Step.name, schema: StepSchema },
            { name: Phase.name, schema: PhaseSchema },
            { name: Day.name, schema: DaySchema },
        ]),
    ],
    controllers: [StepController],
    providers: [StepService],
    exports: [StepService],
})
export class StepModule { }
