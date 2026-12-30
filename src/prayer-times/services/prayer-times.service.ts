import { BadRequestException, Injectable, Optional } from '@nestjs/common';
import {
    CalculationMethod,
    CalculationParameters,
    Coordinates,
    Madhab,
    PrayerTimes,
} from 'adhan';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { getMessages } from '../../common/i18n/messages.js';
import {
    AppCacheService,
    CACHE_PREFIX,
    CACHE_TTL_MS,
} from '../../common/cache/app-cache.service.js';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
    PrayerName,
    PrayerTimesStatus,
} from '../enums/prayer-times.enum.js';
import { GetPrayerTimesQueryDto } from '../dtos/get-prayer-times-query.dto.js';

export interface ResolvedPrayerSlot {
    localTime: string; // HH:mm (24h) in requested timeZone
    iso: string;       // UTC ISO 8601 timestamp
}

export interface ResolvedPrayerTimesResult {
    message: string;
    date: string;
    location: {
        lat: number;
        lng: number;
    };
    timeZone: string;
    utcOffset: string;
    source: string;
    method: PrayerCalculationMethod;
    madhab: PrayerMadhab;
    status: PrayerTimesStatus;
    prayers: Record<PrayerName, ResolvedPrayerSlot | null>;
}

const PRAYER_SOURCE = 'adhan-js';

@Injectable()
export class PrayerTimesService {
    constructor(@Optional() private readonly cache?: AppCacheService) {}

    /**
     * Resolves canonical prayer times for a specific location, local date, IANA timezone,
     * calculation method, and madhab. Never falls back silently to Cairo or stale times.
     */
    async getPrayerTimes(
        query: GetPrayerTimesQueryDto,
        lang: AppLanguage | 'ar' | 'en' = AppLanguage.EN,
    ): Promise<ResolvedPrayerTimesResult> {
        const msg = getMessages(lang);

        const lat = Number(query.lat);
        const lng = Number(query.lng);
        if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
            throw new BadRequestException(msg.invalidLocationCoordinates);
        }
        if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
            throw new BadRequestException(msg.invalidLocationCoordinates);
        }

        const timeZone = typeof query.timeZone === 'string' ? query.timeZone.trim() : '';
        this.assertValidTimeZone(timeZone, msg.invalidTimeZone);

        const dateStr = query.date?.trim() || this.getTodayDateInTimeZone(timeZone);
        const { year, month, day } = this.parseAndValidateLocalDate(dateStr, msg.invalidPrayerDate);

        const method = query.method ?? PrayerCalculationMethod.EGYPTIAN;
        if (!Object.values(PrayerCalculationMethod).includes(method)) {
            throw new BadRequestException(msg.invalidPrayerMethod);
        }

        const madhab = query.madhab ?? PrayerMadhab.SHAFI;
        if (!Object.values(PrayerMadhab).includes(madhab)) {
            throw new BadRequestException(msg.invalidPrayerMadhab);
        }

        const compute = (): ResolvedPrayerTimesResult => {
            const coordinates = new Coordinates(lat, lng);
            const params = this.buildCalculationParams(method, madhab);
            // Midday local calendar date guarantees adhan extracts the exact requested Y/M/D
            const calendarDate = new Date(year, month - 1, day, 12, 0, 0);
            const pt = new PrayerTimes(coordinates, calendarDate, params);

            const prayers: Record<PrayerName, ResolvedPrayerSlot | null> = {
                [PrayerName.FAJR]: this.formatPrayerInstant(pt.fajr, timeZone),
                [PrayerName.DHUHR]: this.formatPrayerInstant(pt.dhuhr, timeZone),
                [PrayerName.ASR]: this.formatPrayerInstant(pt.asr, timeZone),
                [PrayerName.MAGHRIB]: this.formatPrayerInstant(pt.maghrib, timeZone),
                [PrayerName.ISHA]: this.formatPrayerInstant(pt.isha, timeZone),
            };

            const resolvedCount = Object.values(prayers).filter(Boolean).length;
            const status =
                resolvedCount === 5
                    ? PrayerTimesStatus.AVAILABLE
                    : resolvedCount > 0
                        ? PrayerTimesStatus.PARTIAL
                        : PrayerTimesStatus.UNAVAILABLE;

            // Use Dhuhr (or noon UTC of that calendar date) to resolve the exact DST-aware UTC offset
            const offsetAnchor =
                pt.dhuhr && !Number.isNaN(pt.dhuhr.getTime())
                    ? pt.dhuhr
                    : new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

            return {
                message: msg.prayerTimesRetrievedSuccess,
                date: dateStr,
                location: { lat, lng },
                timeZone,
                utcOffset: this.getUtcOffsetForInstant(offsetAnchor, timeZone),
                source: PRAYER_SOURCE,
                method,
                madhab,
                status,
                prayers,
            };
        };

        if (this.cache) {
            const cacheKey = `${CACHE_PREFIX.PRAYER_TIMES}${lang}:${dateStr}:${lat.toFixed(4)}:${lng.toFixed(4)}:${timeZone}:${method}:${madhab}`;
            return this.cache.getOrSet(cacheKey, CACHE_TTL_MS.PRAYER_TIMES, async () => compute());
        }

        return compute();
    }

    /**
     * Helper consumed by Reminders scheduling (KAN-159): returns the UTC Date for a specific
     * prayer on a given local date, or `null` if unavailable.
     */
    async resolveSinglePrayerInstant(params: {
        lat: number;
        lng: number;
        timeZone: string;
        date: string;
        prayer: PrayerName;
        method?: PrayerCalculationMethod;
        madhab?: PrayerMadhab;
    }): Promise<Date | null> {
        const res = await this.getPrayerTimes(
            {
                lat: params.lat,
                lng: params.lng,
                timeZone: params.timeZone,
                date: params.date,
                method: params.method,
                madhab: params.madhab,
            },
            AppLanguage.EN,
        );
        const slot = res.prayers[params.prayer];
        return slot ? new Date(slot.iso) : null;
    }

    /**
     * Returns today's YYYY-MM-DD local calendar date in the given IANA timezone.
     */
    getTodayDateInTimeZone(timeZone: string, now: Date = new Date()): string {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
        }).formatToParts(now);

        const year = parts.find((p) => p.type === 'year')?.value;
        const month = parts.find((p) => p.type === 'month')?.value;
        const day = parts.find((p) => p.type === 'day')?.value;
        return `${year}-${month}-${day}`;
    }

    private assertValidTimeZone(timeZone: string, errorMessage: string): void {
        if (!timeZone) {
            throw new BadRequestException(errorMessage);
        }
        try {
            new Intl.DateTimeFormat('en-US', { timeZone }).format(new Date());
        } catch {
            throw new BadRequestException(errorMessage);
        }
    }

    private parseAndValidateLocalDate(
        dateStr: string,
        errorMessage: string,
    ): { year: number; month: number; day: number } {
        const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!match) {
            throw new BadRequestException(errorMessage);
        }

        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            throw new BadRequestException(errorMessage);
        }

        const check = new Date(Date.UTC(year, month - 1, day));
        if (
            check.getUTCFullYear() !== year ||
            check.getUTCMonth() + 1 !== month ||
            check.getUTCDate() !== day
        ) {
            throw new BadRequestException(errorMessage);
        }

        return { year, month, day };
    }

    private buildCalculationParams(
        method: PrayerCalculationMethod,
        madhab: PrayerMadhab,
    ): CalculationParameters {
        let params: CalculationParameters;
        switch (method) {
            case PrayerCalculationMethod.EGYPTIAN:
                params = CalculationMethod.Egyptian();
                break;
            case PrayerCalculationMethod.UMM_AL_QURA:
                params = CalculationMethod.UmmAlQura();
                break;
            case PrayerCalculationMethod.MUSLIM_WORLD_LEAGUE:
                params = CalculationMethod.MuslimWorldLeague();
                break;
            case PrayerCalculationMethod.KARACHI:
                params = CalculationMethod.Karachi();
                break;
            case PrayerCalculationMethod.NORTH_AMERICA:
                params = CalculationMethod.NorthAmerica();
                break;
            case PrayerCalculationMethod.KUWAIT:
                params = CalculationMethod.Kuwait();
                break;
            case PrayerCalculationMethod.QATAR:
                params = CalculationMethod.Qatar();
                break;
            case PrayerCalculationMethod.DUBAI:
                params = CalculationMethod.Dubai();
                break;
            case PrayerCalculationMethod.SINGAPORE:
                params = CalculationMethod.Singapore();
                break;
            case PrayerCalculationMethod.TURKEY:
                params = CalculationMethod.Turkey();
                break;
            case PrayerCalculationMethod.MOONSIGHTING_COMMITTEE:
                params = CalculationMethod.MoonsightingCommittee();
                break;
            case PrayerCalculationMethod.TEHRAN:
                params = CalculationMethod.Tehran();
                break;
            default:
                params = CalculationMethod.Egyptian();
                break;
        }

        params.madhab = madhab === PrayerMadhab.HANAFI ? Madhab.Hanafi : Madhab.Shafi;
        return params;
    }

    private formatPrayerInstant(
        instant: Date | null | undefined,
        timeZone: string,
    ): ResolvedPrayerSlot | null {
        if (!instant || Number.isNaN(instant.getTime())) {
            return null;
        }

        const localTime = new Intl.DateTimeFormat('en-GB', {
            timeZone,
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        }).format(instant);

        return {
            localTime,
            iso: instant.toISOString(),
        };
    }

    private getUtcOffsetForInstant(instant: Date, timeZone: string): string {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone,
            timeZoneName: 'longOffset',
        }).formatToParts(instant);

        const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
        if (tzPart === 'GMT' || tzPart === 'UTC') {
            return '+00:00';
        }
        return tzPart.replace(/^GMT/, '');
    }
}
