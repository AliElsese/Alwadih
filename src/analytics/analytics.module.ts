import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../auth/schemas/user.schema.js';
import { UserProgress, UserProgressSchema } from '../journey/schemas/user-progress.schema.js';
import { Part, PartSchema } from '../parts/schemas/part.schema.js';
import { AnalyticsService } from './services/analytics.service.js';
import { AnalyticsController } from './controllers/analytics.controller.js';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: User.name, schema: UserSchema },
            { name: UserProgress.name, schema: UserProgressSchema },
            { name: Part.name, schema: PartSchema },
        ]),
    ],
    controllers: [AnalyticsController],
    providers: [AnalyticsService],
    exports: [AnalyticsService],
})
export class AnalyticsModule {}
