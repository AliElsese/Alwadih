import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PrayerName } from '../../prayer-times/enums/prayer-times.enum.js';
import {
    NotificationPermissionStatus,
    ReminderMode,
    ReminderScheduleStatus,
} from '../enums/reminder.enum.js';
import { Reminder } from '../schemas/reminder.schema.js';
import { UserDevice } from '../schemas/user-device.schema.js';
import { FcmPushService } from './fcm-push.service.js';
import { RemindersService } from './reminders.service.js';

const POLL_INTERVAL_MS = 60_000;
const CLAIM_BATCH_LIMIT = 50;

const PRAYER_NAMES_AR: Readonly<Record<PrayerName, string>> = {
    [PrayerName.FAJR]: 'الفجر',
    [PrayerName.DHUHR]: 'الظهر',
    [PrayerName.ASR]: 'العصر',
    [PrayerName.MAGHRIB]: 'المغرب',
    [PrayerName.ISHA]: 'العشاء',
};

@Injectable()
export class ReminderSchedulerService implements OnModuleInit, OnModuleDestroy {
    private readonly logger = new Logger(ReminderSchedulerService.name);
    private timer: ReturnType<typeof setInterval> | null = null;
    private isTicking = false;

    constructor(
        @InjectModel(Reminder.name) private readonly ReminderModel: Model<Reminder>,
        @InjectModel(UserDevice.name) private readonly UserDeviceModel: Model<UserDevice>,
        private readonly remindersService: RemindersService,
        private readonly fcmPushService: FcmPushService,
    ) {}

    onModuleInit(): void {
        if (process.env.NODE_ENV === 'test' || process.env.VITEST) {
            return;
        }
        this.timer = setInterval(() => {
            void this.processDueReminders();
        }, POLL_INTERVAL_MS);
        this.timer.unref?.();
    }

    onModuleDestroy(): void {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    /**
     * Idempotently claims due enabled reminders (`nextFireAt <= now`), advances each
     * reminder's `nextFireAt` immediately to prevent duplicate sends, delivers FCM pushes
     * to active granted devices, and deactivates any invalid tokens.
     */
    async processDueReminders(now: Date = new Date()): Promise<number> {
        if (this.isTicking) {
            return 0;
        }
        this.isTicking = true;

        let processed = 0;
        try {
            for (let i = 0; i < CLAIM_BATCH_LIMIT; i++) {
                // Atomic claim: push nextFireAt far ahead temporarily so concurrent workers cannot double-fire
                const lockUntil = new Date(now.getTime() + 5 * 60_000);
                const due = await this.ReminderModel.findOneAndUpdate(
                    {
                        enabled: true,
                        nextFireAt: { $ne: null, $lte: now },
                    },
                    {
                        $set: {
                            lastFiredAt: now,
                            nextFireAt: lockUntil,
                        },
                    },
                    { new: false },
                )
                    .lean()
                    .exec();

                if (!due) {
                    break;
                }

                processed++;
                await this.deliverAndReschedule(due as unknown as Reminder, now);
            }
        } catch (error) {
            this.logger.error('Reminder scheduler tick failed:', error);
        } finally {
            this.isTicking = false;
        }

        return processed;
    }

    private async deliverAndReschedule(reminder: Reminder, now: Date): Promise<void> {
        const devices = await this.UserDeviceModel.find({
            userId: reminder.userId,
            isActive: true,
            notificationPermission: NotificationPermissionStatus.GRANTED,
            pushToken: { $ne: null },
        })
            .select('pushToken')
            .lean()
            .exec();

        const tokens = devices
            .map((d) => d.pushToken)
            .filter((t): t is string => typeof t === 'string' && t.trim().length > 0);

        let lastScheduleError: string | null = null;
        if (tokens.length > 0) {
            const { title, body } = this.buildNotificationCopy(reminder);
            const result = await this.fcmPushService.sendToTokens({
                tokens,
                title,
                body,
                data: {
                    type: 'READING_REMINDER',
                    reminderId: reminder._id.toString(),
                    mode: reminder.mode,
                },
            });

            if (result.invalidTokens.length > 0) {
                await this.UserDeviceModel.updateMany(
                    { userId: reminder.userId, pushToken: { $in: result.invalidTokens } },
                    { $set: { isActive: false, pushToken: null } },
                ).exec();
            }

            if (result.configured && result.successCount === 0 && result.failureCount > 0) {
                lastScheduleError = 'Push notification delivery failed for all active devices.';
            }
        }

        // Compute the next occurrence strictly after `now` (re-resolving prayer time for tomorrow)
        const nextFireAt = await this.remindersService.computeNextFireAtForReminder(
            reminder,
            new Date(now.getTime() + 1000),
        );

        const scheduleStatus = !nextFireAt
            ? ReminderScheduleStatus.PRAYER_TIME_UNAVAILABLE
            : tokens.length > 0
                ? ReminderScheduleStatus.SCHEDULED
                : ReminderScheduleStatus.NO_DEVICE_TOKEN;

        await this.ReminderModel.updateOne(
            { _id: reminder._id },
            {
                $set: {
                    nextFireAt,
                    scheduleStatus,
                    lastScheduleError,
                },
            },
        ).exec();
    }

    private buildNotificationCopy(reminder: Reminder): { title: string; body: string } {
        if (reminder.mode === ReminderMode.PRAYER && reminder.prayer) {
            const prayerAr = PRAYER_NAMES_AR[reminder.prayer] ?? reminder.prayer;
            const timing =
                reminder.offsetMinutes === 10
                    ? `بعد صلاة ${prayerAr} بـ ١٠ دقائق`
                    : `مع وقت صلاة ${prayerAr}`;
            return {
                title: 'تذكير القراءة — الواضح',
                body: `حان موعد وردك اليومي ${timing}.`,
            };
        }

        return {
            title: reminder.name?.trim() || 'تذكير القراءة — الواضح',
            body: 'حان موعد وردك اليومي في تطبيق الواضح.',
        };
    }
}
