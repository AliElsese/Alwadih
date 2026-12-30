import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, isValidObjectId } from 'mongoose';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
    PrayerName,
} from '../../prayer-times/enums/prayer-times.enum.js';
import { PrayerTimesService } from '../../prayer-times/services/prayer-times.service.js';
import {
    NotificationPermissionStatus,
    ReminderMode,
    ReminderRecurrence,
    ReminderScheduleStatus,
} from '../enums/reminder.enum.js';
import { Reminder, ReminderLocation } from '../schemas/reminder.schema.js';
import { UserDevice } from '../schemas/user-device.schema.js';
import { CreateReminderDto } from '../dtos/create-reminder.dto.js';
import { UpdateReminderDto } from '../dtos/update-reminder.dto.js';
import { SyncRemindersDto } from '../dtos/sync-reminders.dto.js';
import { UpsertDeviceTokenDto } from '../dtos/upsert-device-token.dto.js';

export interface DeviceDeliverySummary {
    hasActiveDevice: boolean;
    hasPushToken: boolean;
    hasGrantedPermission: boolean;
    activeDevicesCount: number;
    permissionState: NotificationPermissionStatus;
}

interface NormalizedReminderInput {
    mode: ReminderMode;
    enabled: boolean;
    timeZone: string;
    prayer?: PrayerName;
    offsetMinutes?: 0 | 10;
    location?: ReminderLocation;
    calculationMethod?: PrayerCalculationMethod;
    madhab?: PrayerMadhab;
    time?: string;
    recurrence?: ReminderRecurrence;
    name?: string;
}

@Injectable()
export class RemindersService {
    constructor(
        @InjectModel(Reminder.name) private readonly ReminderModel: Model<Reminder>,
        @InjectModel(UserDevice.name) private readonly UserDeviceModel: Model<UserDevice>,
        private readonly prayerTimesService: PrayerTimesService,
    ) {}

    /**
     * Lists all reminders for the authenticated learner along with truthful
     * scheduling status and device notification delivery summary.
     */
    async getMyReminders(
        userId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);

        const [reminders, delivery] = await Promise.all([
            this.ReminderModel.find({ userId: userObjectId })
                .sort({ createdAt: 1 })
                .lean()
                .exec(),
            this.getUserDeliverySummary(userObjectId),
        ]);

        return {
            message: msg.remindersRetrievedSuccess,
            count: reminders.length,
            delivery,
            reminders: reminders.map((r) => this.formatReminder(r as unknown as Reminder)),
        };
    }

    /**
     * Creates a single independent reminder (PRAYER or CUSTOM) and computes its next fire time.
     */
    async createReminder(
        userId: string,
        dto: CreateReminderDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);

        const normalized = this.validateAndNormalizeCreateInput(dto, msg);
        const delivery = await this.getUserDeliverySummary(userObjectId);
        const schedule = await this.computeScheduleForInput(normalized, delivery);

        const created = await this.ReminderModel.create({
            userId: userObjectId,
            ...normalized,
            nextFireAt: schedule.nextFireAt,
            scheduleStatus: schedule.scheduleStatus,
            lastScheduleError: schedule.lastScheduleError,
        });

        return {
            message: msg.reminderCreatedSuccess,
            delivery,
            reminder: this.formatReminder(created),
        };
    }

    /**
     * Atomically syncs the learner's entire reminder collection ("Save changes"):
     * updates existing reminders matching `id`, creates new reminders without `id`,
     * and deletes omitted reminders. Rejects silent mode conversions.
     */
    async syncReminders(
        userId: string,
        dto: SyncRemindersDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);

        const [existingList, delivery] = await Promise.all([
            this.ReminderModel.find({ userId: userObjectId }).lean().exec(),
            this.getUserDeliverySummary(userObjectId),
        ]);

        const existingById = new Map<string, Reminder>(
            existingList.map((r) => [r._id.toString(), r as unknown as Reminder]),
        );
        const seenIds = new Set<string>();

        const prepared: Array<{
            id?: string;
            input: NormalizedReminderInput;
            nextFireAt: Date | null;
            scheduleStatus: ReminderScheduleStatus;
            lastScheduleError: string | null;
        }> = [];

        for (const item of dto.reminders) {
            if (item.id) {
                const existing = existingById.get(item.id);
                if (!existing) {
                    throw new NotFoundException(msg.reminderNotFound);
                }
                if (seenIds.has(item.id)) {
                    throw new BadRequestException(msg.reminderDuplicateId);
                }
                if (existing.mode !== item.mode) {
                    throw new BadRequestException(msg.reminderModeCannotChange);
                }
                seenIds.add(item.id);
            }

            const normalized = this.validateAndNormalizeCreateInput(item, msg);
            const schedule = await this.computeScheduleForInput(normalized, delivery);
            prepared.push({
                id: item.id,
                input: normalized,
                ...schedule,
            });
        }

        const idsToDelete = existingList
            .filter((r) => !seenIds.has(r._id.toString()))
            .map((r) => r._id);

        if (idsToDelete.length > 0) {
            await this.ReminderModel.deleteMany({
                _id: { $in: idsToDelete },
                userId: userObjectId,
            }).exec();
        }

        const toUpdate = prepared.filter((p): p is typeof p & { id: string } => Boolean(p.id));
        if (toUpdate.length > 0) {
            await this.ReminderModel.bulkWrite(
                toUpdate.map((p) => ({
                    updateOne: {
                        filter: { _id: new Types.ObjectId(p.id), userId: userObjectId },
                        update: {
                            $set: {
                                ...p.input,
                                nextFireAt: p.nextFireAt,
                                scheduleStatus: p.scheduleStatus,
                                lastScheduleError: p.lastScheduleError,
                            },
                            ...(p.input.mode === ReminderMode.PRAYER
                                ? { $unset: { time: 1, recurrence: 1, name: 1 } }
                                : {
                                      $unset: {
                                          prayer: 1,
                                          offsetMinutes: 1,
                                          location: 1,
                                          calculationMethod: 1,
                                          madhab: 1,
                                          ...(p.input.name === undefined ? { name: 1 } : {}),
                                      },
                                  }),
                        },
                    },
                })),
            );
        }

        const toInsert = prepared.filter((p) => !p.id);
        if (toInsert.length > 0) {
            await this.ReminderModel.insertMany(
                toInsert.map((p) => ({
                    userId: userObjectId,
                    ...p.input,
                    nextFireAt: p.nextFireAt,
                    scheduleStatus: p.scheduleStatus,
                    lastScheduleError: p.lastScheduleError,
                })),
            );
        }

        const finalReminders = await this.ReminderModel.find({ userId: userObjectId })
            .sort({ createdAt: 1 })
            .lean()
            .exec();

        return {
            message: msg.remindersSavedSuccess,
            count: finalReminders.length,
            deletedCount: idsToDelete.length,
            delivery,
            reminders: finalReminders.map((r) => this.formatReminder(r as unknown as Reminder)),
        };
    }

    /**
     * Updates a single reminder (including enable/disable, location/timezone/time changes)
     * and recalculates its next fire time. Rejects silent mode conversions.
     */
    async updateReminder(
        userId: string,
        reminderId: string,
        dto: UpdateReminderDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);
        if (!isValidObjectId(reminderId)) {
            throw new BadRequestException(msg.invalidReminderId);
        }

        const existing = await this.ReminderModel.findOne({
            _id: new Types.ObjectId(reminderId),
            userId: userObjectId,
        }).exec();

        if (!existing) {
            throw new NotFoundException(msg.reminderNotFound);
        }

        if (dto.mode !== undefined && dto.mode !== existing.mode) {
            throw new BadRequestException(msg.reminderModeCannotChange);
        }

        this.assertNoContradictoryFieldsForMode(existing.mode, dto, msg);

        const mergedDto: CreateReminderDto = {
            mode: existing.mode,
            enabled: dto.enabled ?? existing.enabled,
            timeZone: dto.timeZone ?? existing.timeZone,
            prayer: existing.mode === ReminderMode.PRAYER ? (dto.prayer ?? existing.prayer) : undefined,
            offsetMinutes:
                existing.mode === ReminderMode.PRAYER
                    ? (dto.offsetMinutes ?? existing.offsetMinutes)
                    : undefined,
            location:
                existing.mode === ReminderMode.PRAYER
                    ? (dto.location ?? existing.location)
                    : undefined,
            calculationMethod:
                existing.mode === ReminderMode.PRAYER
                    ? (dto.calculationMethod ?? existing.calculationMethod)
                    : undefined,
            madhab: existing.mode === ReminderMode.PRAYER ? (dto.madhab ?? existing.madhab) : undefined,
            time: existing.mode === ReminderMode.CUSTOM ? (dto.time ?? existing.time) : undefined,
            recurrence:
                existing.mode === ReminderMode.CUSTOM
                    ? (dto.recurrence ?? existing.recurrence ?? ReminderRecurrence.DAILY)
                    : undefined,
            name:
                existing.mode === ReminderMode.CUSTOM
                    ? dto.name !== undefined
                        ? dto.name
                        : existing.name
                    : undefined,
        };

        const normalized = this.validateAndNormalizeCreateInput(mergedDto, msg);
        const delivery = await this.getUserDeliverySummary(userObjectId);
        const schedule = await this.computeScheduleForInput(normalized, delivery);

        existing.enabled = normalized.enabled;
        existing.timeZone = normalized.timeZone;
        existing.prayer = normalized.prayer;
        existing.offsetMinutes = normalized.offsetMinutes;
        existing.location = normalized.location;
        existing.calculationMethod = normalized.calculationMethod;
        existing.madhab = normalized.madhab;
        existing.time = normalized.time;
        existing.recurrence = normalized.recurrence;
        existing.name = normalized.name;
        existing.nextFireAt = schedule.nextFireAt;
        existing.scheduleStatus = schedule.scheduleStatus;
        existing.lastScheduleError = schedule.lastScheduleError;

        await existing.save();

        return {
            message: msg.reminderUpdatedSuccess,
            delivery,
            reminder: this.formatReminder(existing),
        };
    }

    /**
     * Deletes a single reminder and cancels its scheduled delivery immediately.
     */
    async deleteReminder(
        userId: string,
        reminderId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);
        if (!isValidObjectId(reminderId)) {
            throw new BadRequestException(msg.invalidReminderId);
        }

        const deleted = await this.ReminderModel.findOneAndDelete({
            _id: new Types.ObjectId(reminderId),
            userId: userObjectId,
        }).exec();

        if (!deleted) {
            throw new NotFoundException(msg.reminderNotFound);
        }

        return {
            message: msg.reminderDeletedSuccess,
            reminder: this.formatReminder(deleted),
        };
    }

    /**
     * Registers/updates a learner's device push token and OS notification permission state.
     * Denied or deferred permissions NEVER erase saved reminders; instead they update
     * scheduleStatus truthfully so UI can inform the learner.
     */
    async upsertDeviceToken(
        userId: string,
        dto: UpsertDeviceTokenDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);
        const deviceId = dto.deviceId.trim();
        const pushToken =
            dto.notificationPermission === NotificationPermissionStatus.GRANTED &&
            dto.pushToken?.trim()
                ? dto.pushToken.trim()
                : null;

        await this.UserDeviceModel.findOneAndUpdate(
            { userId: userObjectId, deviceId },
            {
                $set: {
                    platform: dto.platform,
                    pushToken,
                    notificationPermission: dto.notificationPermission,
                    isActive: true,
                    lastSeenAt: new Date(),
                },
            },
            { upsert: true, new: true },
        ).exec();

        await this.refreshUserRemindersScheduleStatus(userObjectId);
        const delivery = await this.getUserDeliverySummary(userObjectId);

        return {
            message: msg.deviceTokenUpdatedSuccess,
            device: {
                deviceId,
                platform: dto.platform,
                notificationPermission: dto.notificationPermission,
                hasPushToken: Boolean(pushToken),
                isActive: true,
            },
            delivery,
        };
    }

    /**
     * Deactivates a single device (e.g. device-specific logout) so it stops receiving pushes.
     */
    async deactivateDevice(
        userId: string,
        deviceId: string,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ) {
        const msg = getMessages(lang);
        const userObjectId = this.toUserObjectId(userId, msg);

        await this.UserDeviceModel.updateOne(
            { userId: userObjectId, deviceId: deviceId.trim() },
            { $set: { isActive: false, pushToken: null } },
        ).exec();

        await this.refreshUserRemindersScheduleStatus(userObjectId);
        const delivery = await this.getUserDeliverySummary(userObjectId);

        return {
            message: msg.deviceDeactivatedSuccess,
            delivery,
        };
    }

    /**
     * Deactivates all devices for a user on logout so logged-out devices never receive pushes,
     * while preserving all saved reminders.
     */
    async deactivateAllUserDevices(userId: string): Promise<void> {
        if (!isValidObjectId(userId)) {
            return;
        }
        const userObjectId = new Types.ObjectId(userId);
        await this.UserDeviceModel.updateMany(
            { userId: userObjectId, isActive: true },
            { $set: { isActive: false, pushToken: null } },
        ).exec();
        await this.refreshUserRemindersScheduleStatus(userObjectId);
    }

    /**
     * Recomputes `nextFireAt` for an already-persisted reminder (used by ReminderSchedulerService
     * after firing a reminder so the next day's delivery is scheduled without duplicates).
     */
    async computeNextFireAtForReminder(
        reminder: Pick<
            Reminder,
            | 'mode'
            | 'enabled'
            | 'timeZone'
            | 'prayer'
            | 'offsetMinutes'
            | 'location'
            | 'calculationMethod'
            | 'madhab'
            | 'time'
        >,
        after: Date = new Date(),
    ): Promise<Date | null> {
        if (!reminder.enabled) {
            return null;
        }

        if (reminder.mode === ReminderMode.CUSTOM) {
            if (!reminder.time) return null;
            return this.computeNextCustomFireAt(reminder.time, reminder.timeZone, after);
        }

        if (!reminder.prayer || !reminder.location) {
            return null;
        }

        return this.computeNextPrayerFireAt(
            reminder.prayer,
            reminder.offsetMinutes ?? 0,
            reminder.location,
            reminder.timeZone,
            reminder.calculationMethod ?? PrayerCalculationMethod.EGYPTIAN,
            reminder.madhab ?? PrayerMadhab.SHAFI,
            after,
        );
    }

    // ─── Internal Validation & Scheduling Helpers ─────────────────────────────

    private toUserObjectId(userId: string, msg: ReturnType<typeof getMessages>): Types.ObjectId {
        if (!isValidObjectId(userId)) {
            throw new BadRequestException(msg.preferencesInvalidUserId);
        }
        return new Types.ObjectId(userId);
    }

    private assertValidTimeZone(timeZone: string, msg: ReturnType<typeof getMessages>): void {
        if (!timeZone || !timeZone.trim()) {
            throw new BadRequestException(msg.invalidTimeZone);
        }
        try {
            new Intl.DateTimeFormat('en-US', { timeZone: timeZone.trim() }).format(new Date());
        } catch {
            throw new BadRequestException(msg.invalidTimeZone);
        }
    }

    private assertNoContradictoryFieldsForMode(
        mode: ReminderMode,
        dto: Partial<CreateReminderDto>,
        msg: ReturnType<typeof getMessages>,
    ): void {
        if (mode === ReminderMode.PRAYER) {
            if (dto.time !== undefined || dto.recurrence !== undefined || dto.name !== undefined) {
                throw new BadRequestException(msg.reminderContradictoryFields);
            }
        } else if (mode === ReminderMode.CUSTOM) {
            if (
                dto.prayer !== undefined ||
                dto.offsetMinutes !== undefined ||
                dto.location !== undefined ||
                dto.calculationMethod !== undefined ||
                dto.madhab !== undefined
            ) {
                throw new BadRequestException(msg.reminderContradictoryFields);
            }
        }
    }

    private validateAndNormalizeCreateInput(
        dto: CreateReminderDto,
        msg: ReturnType<typeof getMessages>,
    ): NormalizedReminderInput {
        const timeZone = dto.timeZone?.trim() ?? '';
        this.assertValidTimeZone(timeZone, msg);
        this.assertNoContradictoryFieldsForMode(dto.mode, dto, msg);

        const enabled = dto.enabled ?? true;

        if (dto.mode === ReminderMode.PRAYER) {
            if (!dto.prayer || dto.offsetMinutes === undefined || !dto.location) {
                throw new BadRequestException(msg.reminderPrayerFieldsRequired);
            }
            const lat = Number(dto.location.lat);
            const lng = Number(dto.location.lng);
            if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
                throw new BadRequestException(msg.invalidLocationCoordinates);
            }

            return {
                mode: ReminderMode.PRAYER,
                enabled,
                timeZone,
                prayer: dto.prayer,
                offsetMinutes: dto.offsetMinutes,
                location: {
                    ...(dto.location.label?.trim() ? { label: dto.location.label.trim() } : {}),
                    lat,
                    lng,
                },
                calculationMethod: dto.calculationMethod ?? PrayerCalculationMethod.EGYPTIAN,
                madhab: dto.madhab ?? PrayerMadhab.SHAFI,
            };
        }

        // CUSTOM mode
        if (!dto.time || !/^([01]\d|2[0-3]):[0-5]\d$/.test(dto.time)) {
            throw new BadRequestException(msg.reminderCustomTimeRequired);
        }

        const trimmedName = dto.name?.trim();
        return {
            mode: ReminderMode.CUSTOM,
            enabled,
            timeZone,
            time: dto.time,
            recurrence: dto.recurrence ?? ReminderRecurrence.DAILY,
            ...(trimmedName ? { name: trimmedName } : {}),
        };
    }

    private async getUserDeliverySummary(userId: Types.ObjectId): Promise<DeviceDeliverySummary> {
        const devices = await this.UserDeviceModel.find({ userId, isActive: true })
            .select('pushToken notificationPermission')
            .lean()
            .exec();

        const hasActiveDevice = devices.length > 0;
        const hasGrantedPermission = devices.some(
            (d) => d.notificationPermission === NotificationPermissionStatus.GRANTED,
        );
        const hasPushToken = devices.some(
            (d) =>
                d.notificationPermission === NotificationPermissionStatus.GRANTED &&
                typeof d.pushToken === 'string' &&
                d.pushToken.trim().length > 0,
        );

        let permissionState = NotificationPermissionStatus.UNKNOWN;
        if (hasGrantedPermission) {
            permissionState = NotificationPermissionStatus.GRANTED;
        } else if (devices.some((d) => d.notificationPermission === NotificationPermissionStatus.DENIED)) {
            permissionState = NotificationPermissionStatus.DENIED;
        } else if (devices.some((d) => d.notificationPermission === NotificationPermissionStatus.DEFERRED)) {
            permissionState = NotificationPermissionStatus.DEFERRED;
        }

        return {
            hasActiveDevice,
            hasPushToken,
            hasGrantedPermission,
            activeDevicesCount: devices.length,
            permissionState,
        };
    }

    private async computeScheduleForInput(
        input: NormalizedReminderInput,
        delivery: DeviceDeliverySummary,
        now: Date = new Date(),
    ): Promise<{
        nextFireAt: Date | null;
        scheduleStatus: ReminderScheduleStatus;
        lastScheduleError: string | null;
    }> {
        if (!input.enabled) {
            return {
                nextFireAt: null,
                scheduleStatus: ReminderScheduleStatus.DISABLED,
                lastScheduleError: null,
            };
        }

        const nextFireAt = await this.computeNextFireAtForReminder(input, now);
        if (!nextFireAt) {
            return {
                nextFireAt: null,
                scheduleStatus: ReminderScheduleStatus.PRAYER_TIME_UNAVAILABLE,
                lastScheduleError: 'Prayer time could not be resolved for the selected location and date.',
            };
        }

        if (!delivery.hasGrantedPermission) {
            return {
                nextFireAt,
                scheduleStatus: delivery.hasActiveDevice
                    ? ReminderScheduleStatus.PERMISSION_REQUIRED
                    : ReminderScheduleStatus.NO_DEVICE_TOKEN,
                lastScheduleError: null,
            };
        }

        if (!delivery.hasPushToken) {
            return {
                nextFireAt,
                scheduleStatus: ReminderScheduleStatus.NO_DEVICE_TOKEN,
                lastScheduleError: null,
            };
        }

        return {
            nextFireAt,
            scheduleStatus: ReminderScheduleStatus.SCHEDULED,
            lastScheduleError: null,
        };
    }

    private async refreshUserRemindersScheduleStatus(userId: Types.ObjectId): Promise<void> {
        const [reminders, delivery] = await Promise.all([
            this.ReminderModel.find({ userId }).lean().exec(),
            this.getUserDeliverySummary(userId),
        ]);

        if (reminders.length === 0) return;

        const ops: Array<{
            updateOne: { filter: { _id: Types.ObjectId }; update: { $set: { scheduleStatus: ReminderScheduleStatus } } };
        }> = [];

        for (const r of reminders) {
            let nextStatus: ReminderScheduleStatus;
            if (!r.enabled) {
                nextStatus = ReminderScheduleStatus.DISABLED;
            } else if (!r.nextFireAt) {
                nextStatus = ReminderScheduleStatus.PRAYER_TIME_UNAVAILABLE;
            } else if (!delivery.hasGrantedPermission) {
                nextStatus = delivery.hasActiveDevice
                    ? ReminderScheduleStatus.PERMISSION_REQUIRED
                    : ReminderScheduleStatus.NO_DEVICE_TOKEN;
            } else if (!delivery.hasPushToken) {
                nextStatus = ReminderScheduleStatus.NO_DEVICE_TOKEN;
            } else {
                nextStatus = ReminderScheduleStatus.SCHEDULED;
            }

            if (r.scheduleStatus !== nextStatus) {
                ops.push({
                    updateOne: {
                        filter: { _id: r._id as Types.ObjectId },
                        update: { $set: { scheduleStatus: nextStatus } },
                    },
                });
            }
        }

        if (ops.length > 0) {
            await this.ReminderModel.bulkWrite(ops);
        }
    }

    private async computeNextPrayerFireAt(
        prayer: PrayerName,
        offsetMinutes: 0 | 10,
        location: ReminderLocation,
        timeZone: string,
        method: PrayerCalculationMethod,
        madhab: PrayerMadhab,
        after: Date,
    ): Promise<Date | null> {
        const today = this.prayerTimesService.getTodayDateInTimeZone(timeZone, after);
        const offsetMs = offsetMinutes * 60 * 1000;

        const todayInstant = await this.prayerTimesService.resolveSinglePrayerInstant({
            lat: location.lat,
            lng: location.lng,
            timeZone,
            date: today,
            prayer,
            method,
            madhab,
        });

        if (todayInstant) {
            const candidate = new Date(todayInstant.getTime() + offsetMs);
            if (candidate.getTime() > after.getTime()) {
                return candidate;
            }
        }

        const tomorrow = this.addOneCalendarDay(today);
        const tomorrowInstant = await this.prayerTimesService.resolveSinglePrayerInstant({
            lat: location.lat,
            lng: location.lng,
            timeZone,
            date: tomorrow,
            prayer,
            method,
            madhab,
        });

        return tomorrowInstant ? new Date(tomorrowInstant.getTime() + offsetMs) : null;
    }

    /**
     * Resolves the next UTC fire instant for a daily local HH:mm time in an IANA timezone,
     * accurately handling Daylight Saving Time (DST) transitions.
     */
    private computeNextCustomFireAt(time: string, timeZone: string, after: Date): Date {
        const [hourStr, minuteStr] = time.split(':');
        const hour = Number(hourStr);
        const minute = Number(minuteStr);

        const today = this.prayerTimesService.getTodayDateInTimeZone(timeZone, after);
        const todayCandidate = this.localDateTimeToUtc(today, hour, minute, timeZone);
        if (todayCandidate.getTime() > after.getTime()) {
            return todayCandidate;
        }

        const tomorrow = this.addOneCalendarDay(today);
        return this.localDateTimeToUtc(tomorrow, hour, minute, timeZone);
    }

    private localDateTimeToUtc(
        dateStr: string,
        hour: number,
        minute: number,
        timeZone: string,
    ): Date {
        const [year, month, day] = dateStr.split('-').map(Number);
        const targetWallUtc = Date.UTC(year, month - 1, day, hour, minute, 0, 0);
        let guessMs = targetWallUtc;

        const fmt = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        });

        for (let pass = 0; pass < 2; pass++) {
            const parts = fmt.formatToParts(new Date(guessMs));
            const gotY = Number(parts.find((p) => p.type === 'year')?.value);
            const gotM = Number(parts.find((p) => p.type === 'month')?.value);
            const gotD = Number(parts.find((p) => p.type === 'day')?.value);
            const gotH = Number(parts.find((p) => p.type === 'hour')?.value);
            const gotMin = Number(parts.find((p) => p.type === 'minute')?.value);
            const gotWallUtc = Date.UTC(gotY, gotM - 1, gotD, gotH, gotMin, 0, 0);
            const diff = targetWallUtc - gotWallUtc;
            if (diff === 0) break;
            guessMs += diff;
        }

        return new Date(guessMs);
    }

    private addOneCalendarDay(dateStr: string): string {
        const [year, month, day] = dateStr.split('-').map(Number);
        const next = new Date(Date.UTC(year, month - 1, day + 1));
        const y = next.getUTCFullYear();
        const m = String(next.getUTCMonth() + 1).padStart(2, '0');
        const d = String(next.getUTCDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    private formatReminder(r: Reminder) {
        return {
            id: r._id.toString(),
            mode: r.mode,
            enabled: r.enabled,
            timeZone: r.timeZone,
            ...(r.mode === ReminderMode.PRAYER
                ? {
                      prayer: r.prayer,
                      offsetMinutes: r.offsetMinutes ?? 0,
                      location: r.location ?? null,
                      calculationMethod: r.calculationMethod ?? PrayerCalculationMethod.EGYPTIAN,
                      madhab: r.madhab ?? PrayerMadhab.SHAFI,
                  }
                : {
                      time: r.time,
                      recurrence: r.recurrence ?? ReminderRecurrence.DAILY,
                      name: r.name ?? null,
                  }),
            nextFireAt: r.nextFireAt ? new Date(r.nextFireAt).toISOString() : null,
            lastFiredAt: r.lastFiredAt ? new Date(r.lastFiredAt).toISOString() : null,
            scheduleStatus: r.scheduleStatus,
            lastScheduleError: r.lastScheduleError ?? null,
            updatedAt: (r as unknown as { updatedAt?: Date }).updatedAt ?? null,
        };
    }
}
