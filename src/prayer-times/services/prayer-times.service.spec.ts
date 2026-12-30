import { BadRequestException } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AppLanguage } from '../../common/i18n/language.decorator.js';
import { AppCacheService } from '../../common/cache/app-cache.service.js';
import {
    PrayerCalculationMethod,
    PrayerMadhab,
    PrayerName,
    PrayerTimesStatus,
} from '../enums/prayer-times.enum.js';
import { PrayerTimesService } from './prayer-times.service.js';

describe('PrayerTimesService (KAN-158)', () => {
    it('resolves canonical 5 daily prayer times for Cairo with default EGYPTIAN method', async () => {
        const service = new PrayerTimesService();
        const res = await service.getPrayerTimes(
            {
                lat: 30.0444,
                lng: 31.2357,
                timeZone: 'Africa/Cairo',
                date: '2026-12-30',
            },
            AppLanguage.EN,
        );

        expect(res.status).toBe(PrayerTimesStatus.AVAILABLE);
        expect(res.date).toBe('2026-12-30');
        expect(res.timeZone).toBe('Africa/Cairo');
        expect(res.utcOffset).toBe('+02:00');
        expect(res.source).toBe('adhan-js');
        expect(res.method).toBe(PrayerCalculationMethod.EGYPTIAN);
        expect(res.madhab).toBe(PrayerMadhab.SHAFI);

        for (const prayer of Object.values(PrayerName)) {
            const slot = res.prayers[prayer];
            expect(slot).not.toBeNull();
            expect(slot!.localTime).toMatch(/^\d{2}:\d{2}$/);
            expect(new Date(slot!.iso).toISOString()).toBe(slot!.iso);
        }

        // Chronological order: Fajr < Dhuhr < Asr < Maghrib < Isha
        const ordered = [
            res.prayers.FAJR!.iso,
            res.prayers.DHUHR!.iso,
            res.prayers.ASR!.iso,
            res.prayers.MAGHRIB!.iso,
            res.prayers.ISHA!.iso,
        ];
        expect([...ordered].sort()).toEqual(ordered);
    });

    it('accounts for timezone and Daylight Saving Time (DST) changes accurately', async () => {
        const service = new PrayerTimesService();

        // Winter in New York -> EST (-05:00)
        const winter = await service.getPrayerTimes({
            lat: 40.7128,
            lng: -74.006,
            timeZone: 'America/New_York',
            date: '2026-01-15',
            method: PrayerCalculationMethod.NORTH_AMERICA,
        });
        expect(winter.utcOffset).toBe('-05:00');
        expect(winter.method).toBe(PrayerCalculationMethod.NORTH_AMERICA);

        // Summer in New York -> EDT (-04:00)
        const summer = await service.getPrayerTimes({
            lat: 40.7128,
            lng: -74.006,
            timeZone: 'America/New_York',
            date: '2026-07-15',
            method: PrayerCalculationMethod.NORTH_AMERICA,
        });
        expect(summer.utcOffset).toBe('-04:00');
        expect(summer.prayers.FAJR!.localTime).not.toBe(winter.prayers.FAJR!.localTime);
    });

    it('reflects different calculation methods and madhabs (SHAFI vs HANAFI Asr)', async () => {
        const service = new PrayerTimesService();

        const shafi = await service.getPrayerTimes({
            lat: 21.4225,
            lng: 39.8262,
            timeZone: 'Asia/Riyadh',
            date: '2026-06-15',
            method: PrayerCalculationMethod.UMM_AL_QURA,
            madhab: PrayerMadhab.SHAFI,
        });
        const hanafi = await service.getPrayerTimes({
            lat: 21.4225,
            lng: 39.8262,
            timeZone: 'Asia/Riyadh',
            date: '2026-06-15',
            method: PrayerCalculationMethod.UMM_AL_QURA,
            madhab: PrayerMadhab.HANAFI,
        });

        expect(shafi.utcOffset).toBe('+03:00');
        expect(new Date(hanafi.prayers.ASR!.iso).getTime()).toBeGreaterThan(
            new Date(shafi.prayers.ASR!.iso).getTime(),
        );
    });

    it('rejects invalid coordinates, invalid timezone, invalid calendar date, and unsupported method without falling back to Cairo', async () => {
        const service = new PrayerTimesService();

        await expect(
            service.getPrayerTimes({ lat: 95, lng: 31, timeZone: 'Africa/Cairo' }),
        ).rejects.toThrow(BadRequestException);

        await expect(
            service.getPrayerTimes({ lat: 30, lng: 200, timeZone: 'Africa/Cairo' }),
        ).rejects.toThrow(BadRequestException);

        await expect(
            service.getPrayerTimes({ lat: 30, lng: 31, timeZone: 'Invalid/Zone' }),
        ).rejects.toThrow(BadRequestException);

        await expect(
            service.getPrayerTimes({
                lat: 30,
                lng: 31,
                timeZone: 'Africa/Cairo',
                date: '2026-02-30',
            }),
        ).rejects.toThrow(BadRequestException);

        await expect(
            service.getPrayerTimes({
                lat: 30,
                lng: 31,
                timeZone: 'Africa/Cairo',
                method: 'UNSUPPORTED' as PrayerCalculationMethod,
            }),
        ).rejects.toThrow(BadRequestException);
    });

    it('resolves a single prayer instant and caches by (date, location, timeZone, method, madhab)', async () => {
        const cache = new AppCacheService();
        const service = new PrayerTimesService(cache);

        const first = await service.getPrayerTimes(
            {
                lat: 24.7136,
                lng: 46.6753,
                timeZone: 'Asia/Riyadh',
                date: '2026-12-30',
                method: PrayerCalculationMethod.UMM_AL_QURA,
            },
            AppLanguage.AR,
        );
        const second = await service.getPrayerTimes(
            {
                lat: 24.7136,
                lng: 46.6753,
                timeZone: 'Asia/Riyadh',
                date: '2026-12-30',
                method: PrayerCalculationMethod.UMM_AL_QURA,
            },
            AppLanguage.AR,
        );

        expect(first.message).toBe('تم جلب مواقيت الصلاة بنجاح.');
        expect(second).toBe(first); // served from cache

        const fajrInstant = await service.resolveSinglePrayerInstant({
            lat: 24.7136,
            lng: 46.6753,
            timeZone: 'Asia/Riyadh',
            date: '2026-12-30',
            prayer: PrayerName.FAJR,
            method: PrayerCalculationMethod.UMM_AL_QURA,
        });
        expect(fajrInstant).toBeInstanceOf(Date);
        expect(fajrInstant!.toISOString()).toBe(first.prayers.FAJR!.iso);
    });
});
