import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../auth/schemas/user.schema.js';
import { UserProgress, UserProgressSchema } from '../journey/schemas/user-progress.schema.js';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { Unit, UnitSchema } from '../units/schemas/unit.schema.js';
import { Lesson, LessonSchema } from '../lessons/schemas/lesson.schema.js';
import { AdminAuditLog, AdminAuditLogSchema } from './schemas/admin-audit-log.schema.js';
import { LearnersService } from './services/learners.service.js';
import { LearnersController } from './controllers/learners.controller.js';
import { RemindersModule } from '../reminders/reminders.module.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: UserProgress.name, schema: UserProgressSchema },
            { name: Part.name, schema: PartSchema },
            { name: Unit.name, schema: UnitSchema },
            { name: Lesson.name, schema: LessonSchema },
            { name: AdminAuditLog.name, schema: AdminAuditLogSchema },
        ]),
        RemindersModule,
    ],
    controllers: [LearnersController],
    providers: [LearnersService],
    exports: [LearnersService],
})
export class LearnersModule {}
