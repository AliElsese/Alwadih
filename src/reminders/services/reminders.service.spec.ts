import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import {
    PrayerCalculationMethod,
    PrayerName,
} from '../../prayer-times/enums/prayer-times.enum.js';
import { PrayerTimesService } from '../../prayer-times/services/prayer-times.service.js';
import {
    DevicePlatform,
    NotificationPermissionStatus,
    ReminderMode,
    ReminderRecurrence,
    ReminderScheduleStatus,
} from '../enums/reminder.enum.js';
import { RemindersService } from './reminders.service.js';
import { ReminderSchedulerService } from './reminder-scheduler.service.js';

describe('RemindersService & ReminderSchedulerService (KAN-159)', () => {
    const userId = new Types.ObjectId().toString();
    let reminderModelMock: any;
    let userDeviceModelMock: any;
    let prayerTimesService: PrayerTimesService;
    let remindersService: RemindersService;
    let fcmPushMock: any;
    let schedulerService: ReminderSchedulerService;

    beforeEach(() => {
        prayerTimesService = new PrayerTimesService();

        reminderModelMock = {
            find: vi.fn().mockReturnValue({
                sort: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([]),
                    }),
                }),
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue([]),
                }),
            }),
            findOne: vi.fn(),
            findOneAndUpdate: vi.fn(),
            findOneAndDelete: vi.fn(),
            create: vi.fn().mockImplementation(async (doc: any) => ({
                _id: new Types.ObjectId(),
                ...doc,
            })),
            updateOne: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) }),
            deleteMany: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) }),
            bulkWrite: vi.fn().mockResolvedValue({}),
            insertMany: vi.fn().mockResolvedValue([]),
        };

        userDeviceModelMock = {
            find: vi.fn().mockReturnValue({
                select: vi.fn().mockReturnValue({
                    lean: vi.fn().mockReturnValue({
                        exec: vi.fn().mockResolvedValue([
                            {
                                pushToken: 'fcm-secret-token-123',
                                notificationPermission: NotificationPermissionStatus.GRANTED,
                            },
                        ]),
                    }),
                }),
            }),
            findOneAndUpdate: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) }),
            updateOne: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) }),
            updateMany: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue({}) }),
        };

        remindersService = new RemindersService(
            reminderModelMock,
            userDeviceModelMock,
            prayerTimesService,
        );

        fcmPushMock = {
            sendToTokens: vi.fn().mockResolvedValue({
                configured: true,
                successCount: 1,
                failureCount: 0,
                invalidTokens: [],
            }),
        };

        schedulerService = new ReminderSchedulerService(
            reminderModelMock,
            userDeviceModelMock,
            remindersService,
            fcmPushMock,
        );
    });

    it('creates independent PRAYER and CUSTOM reminders with computed nextFireAt and SCHEDULED status', async () => {
        const prayerRes = await remindersService.createReminder(
            userId,
            {
                mode: ReminderMode.PRAYER,
                timeZone: 'Africa/Cairo',
                prayer: PrayerName.FAJR,
                offsetMinutes: 10,
                location: { label: 'القاهرة', lat: 30.0444, lng: 31.2357 },
                calculationMethod: PrayerCalculationMethod.EGYPTIAN,
            },
            AppLanguage.AR,
        );

        expect(prayerRes.reminder.mode).toBe(ReminderMode.PRAYER);
        expect(prayerRes.reminder.prayer).toBe(PrayerName.FAJR);
        expect(prayerRes.reminder.offsetMinutes).toBe(10);
        expect(prayerRes.reminder.scheduleStatus).toBe(ReminderScheduleStatus.SCHEDULED);
        expect(prayerRes.reminder.nextFireAt).not.toBeNull();
        expect(new Date(prayerRes.reminder.nextFireAt!).getTime()).toBeGreaterThan(Date.now());

        const customRes = await remindersService.createReminder(
            userId,
            {
                mode: ReminderMode.CUSTOM,
                timeZone: 'America/New_York',
                time: '21:30',
                recurrence: ReminderRecurrence.DAILY,
                name: 'ورد المساء',
            },
            AppLanguage.EN,
        );

        expect(customRes.reminder.mode).toBe(ReminderMode.CUSTOM);
        expect(customRes.reminder.time).toBe('21:30');
        expect(customRes.reminder.name).toBe('ورد المساء');
        expect(customRes.reminder.scheduleStatus).toBe(ReminderScheduleStatus.SCHEDULED);
        expect(new Date(customRes.reminder.nextFireAt!).getTime()).toBeGreaterThan(Date.now());
    });

    it('rejects contradictory mode fields and blocks silent mode conversion on update', async () => {
        // PRAYER with CUSTOM time field -> 400
        await expect(
            remindersService.createReminder(userId, {
                mode: ReminderMode.PRAYER,
                timeZone: 'Africa/Cairo',
                prayer: PrayerName.FAJR,
                offsetMinutes: 0,
                location: { lat: 30.0444, lng: 31.2357 },
                time: '21:30',
            }),
        ).rejects.toThrow(BadRequestException);

        // CUSTOM with PRAYER field -> 400
        await expect(
            remindersService.createReminder(userId, {
                mode: ReminderMode.CUSTOM,
                timeZone: 'Africa/Cairo',
                time: '21:30',
                prayer: PrayerName.MAGHRIB,
            }),
        ).rejects.toThrow(BadRequestException);

        // Attempt to convert existing PRAYER reminder to CUSTOM on PATCH -> 400
        const reminderId = new Types.ObjectId();
        reminderModelMock.findOne.mockReturnValue({
            exec: vi.fn().mockResolvedValue({
                _id: reminderId,
                userId: new Types.ObjectId(userId),
                mode: ReminderMode.PRAYER,
                enabled: true,
                timeZone: 'Africa/Cairo',
                prayer: PrayerName.FAJR,
                offsetMinutes: 0,
                location: { lat: 30.0444, lng: 31.2357 },
                save: vi.fn(),
            }),
        });

        await expect(
            remindersService.updateReminder(userId, reminderId.toString(), {
                mode: ReminderMode.CUSTOM,
                time: '20:00',
            }),
        ).rejects.toThrow(BadRequestException);
    });

    it('preserves reminders when OS permission is DENIED and never exposes raw pushToken', async () => {
        userDeviceModelMock.find.mockReturnValue({
            select: vi.fn().mockReturnValue({
                lean: vi.fn().mockReturnValue({
                    exec: vi.fn().mockResolvedValue([
                        {
                            pushToken: null,
                            notificationPermission: NotificationPermissionStatus.DENIED,
                        },
                    ]),
                }),
            }),
        });

        const res = await remindersService.createReminder(
            userId,
            {
                mode: ReminderMode.CUSTOM,
                timeZone: 'Africa/Cairo',
                time: '22:00',
            },
            AppLanguage.EN,
        );

        expect(res.reminder.enabled).toBe(true);
        expect(res.reminder.scheduleStatus).toBe(ReminderScheduleStatus.PERMISSION_REQUIRED);
        expect(res.delivery.permissionState).toBe(NotificationPermissionStatus.DENIED);

        const deviceRes = await remindersService.upsertDeviceToken(
            userId,
            {
                deviceId: 'dev-1',
                platform: DevicePlatform.ANDROID,
                pushToken: 'secret-token-should-never-echo',
                notificationPermission: NotificationPermissionStatus.DENIED,
            },
            AppLanguage.EN,
        );
        expect('pushToken' in deviceRes.device).toBe(false);
        expect(deviceRes.device.hasPushToken).toBe(false);
    });

    it('processes due reminders idempotently, sends FCM push, deactivates invalid tokens, and schedules next day', async () => {
        const dueReminderId = new Types.ObjectId();
        const dueReminder = {
            _id: dueReminderId,
            userId: new Types.ObjectId(userId),
            mode: ReminderMode.CUSTOM,
            enabled: true,
            timeZone: 'Africa/Cairo',
            time: '21:30',
            name: 'ورد المساء',
            nextFireAt: new Date(Date.now() - 5000),
        };

        reminderModelMock.findOneAndUpdate
            .mockReturnValueOnce({
                lean: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(dueReminder) }),
            })
            .mockReturnValueOnce({
                lean: vi.fn().mockReturnValue({ exec: vi.fn().mockResolvedValue(null) }),
            });

        fcmPushMock.sendToTokens.mockResolvedValue({
            configured: true,
            successCount: 0,
            failureCount: 1,
            invalidTokens: ['fcm-secret-token-123'],
        });

        const count = await schedulerService.processDueReminders(new Date());
        expect(count).toBe(1);
        expect(fcmPushMock.sendToTokens).toHaveBeenCalledTimes(1);
        expect(userDeviceModelMock.updateMany).toHaveBeenCalledWith(
            { userId: dueReminder.userId, pushToken: { $in: ['fcm-secret-token-123'] } },
            { $set: { isActive: false, pushToken: null } },
        );
        expect(reminderModelMock.updateOne).toHaveBeenCalled();
    });
});
