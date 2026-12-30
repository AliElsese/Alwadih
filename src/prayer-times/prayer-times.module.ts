import { Module } from '@nestjs/common';
import { PrayerTimesController } from './controllers/prayer-times.controller.js';
import { PrayerTimesService } from './services/prayer-times.service.js';

@Module({
    controllers: [PrayerTimesController],
    providers: [PrayerTimesService],
    exports: [PrayerTimesService],
})
export class PrayerTimesModule {}
