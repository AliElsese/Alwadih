import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PrayerTimesModule } from '../prayer-times/prayer-times.module.js';
import { Reminder, ReminderSchema } from './schemas/reminder.schema.js';
import { UserDevice, UserDeviceSchema } from './schemas/user-device.schema.js';
import { FcmPushService } from './services/fcm-push.service.js';
import { RemindersService } from './services/reminders.service.js';
import { ReminderSchedulerService } from './services/reminder-scheduler.service.js';
import { RemindersController } from './controllers/reminders.controller.js';

@Module({
    imports: [
        PrayerTimesModule,
        MongooseModule.forFeature([
            { name: Reminder.name, schema: ReminderSchema },
            { name: UserDevice.name, schema: UserDeviceSchema },
        ]),
    ],
    controllers: [RemindersController],
    providers: [FcmPushService, RemindersService, ReminderSchedulerService],
    exports: [RemindersService, FcmPushService],
})
export class RemindersModule {}
