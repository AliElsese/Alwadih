import { describe, it, expect } from 'vitest';
import {
    POINTS_PER_COMPLETED_DAY,
    computeUpdatedStreak,
    getLiveStreak,
    getLocalDateString,
    getPreviousCalendarDate,
    isValidIanaTimezone,
} from './streak.util.js';

describe('streak.util', () => {
    it('keeps fixed points per completed day at 10', () => {
        expect(POINTS_PER_COMPLETED_DAY).toBe(10);
    });

    it('validates IANA timezones accurately', () => {
        expect(isValidIanaTimezone('Africa/Cairo')).toBe(true);
        expect(isValidIanaTimezone('America/New_York')).toBe(true);
        expect(isValidIanaTimezone('UTC')).toBe(true);
        expect(isValidIanaTimezone('Invalid/Timezone')).toBe(false);
        expect(isValidIanaTimezone('')).toBe(false);
        expect(isValidIanaTimezone(null)).toBe(false);
    });

    it('formats local calendar dates respecting IANA timezone boundaries', () => {
        // 2026-12-27 23:30 UTC is already 2026-12-28 01:30 in Africa/Cairo (UTC+2)
        const instant = new Date('2026-12-27T23:30:00.000Z');
        expect(getLocalDateString(instant, 'UTC')).toBe('2026-12-27');
        expect(getLocalDateString(instant, 'Africa/Cairo')).toBe('2026-12-28');
    });

    it('computes previous calendar date across month and year boundaries', () => {
        expect(getPreviousCalendarDate('2026-01-01')).toBe('2025-12-31');
        expect(getPreviousCalendarDate('2026-03-01')).toBe('2026-02-28');
    });

    it('increments streak on consecutive days, holds on same day, preserves on westward shift, and resets on gaps', () => {
        const day1 = computeUpdatedStreak({
            currentStreak: 0,
            longestStreak: 0,
            lastActiveLocalDate: null,
            activityLocalDate: '2026-12-25',
        });
        expect(day1).toEqual({
            currentStreak: 1,
            longestStreak: 1,
            lastActiveLocalDate: '2026-12-25',
            streakIncremented: true,
        });

        // Second open on the same calendar date should NOT increment streak
        const sameDay = computeUpdatedStreak({
            currentStreak: day1.currentStreak,
            longestStreak: day1.longestStreak,
            lastActiveLocalDate: day1.lastActiveLocalDate,
            activityLocalDate: '2026-12-25',
        });
        expect(sameDay.currentStreak).toBe(1);
        expect(sameDay.streakIncremented).toBe(false);

        // Next consecutive day increments to 2
        const day2 = computeUpdatedStreak({
            currentStreak: sameDay.currentStreak,
            longestStreak: sameDay.longestStreak,
            lastActiveLocalDate: sameDay.lastActiveLocalDate,
            activityLocalDate: '2026-12-26',
        });
        expect(day2.currentStreak).toBe(2);
        expect(day2.longestStreak).toBe(2);
        expect(day2.streakIncremented).toBe(true);

        // Westward timezone shift (local date earlier than lastActiveLocalDate) preserves streak
        const westwardShift = computeUpdatedStreak({
            currentStreak: day2.currentStreak,
            longestStreak: day2.longestStreak,
            lastActiveLocalDate: day2.lastActiveLocalDate,
            activityLocalDate: '2026-12-25',
        });
        expect(westwardShift.currentStreak).toBe(2);
        expect(westwardShift.lastActiveLocalDate).toBe('2026-12-26');
        expect(westwardShift.streakIncremented).toBe(false);

        // Gap of 2 days resets currentStreak to 1 while preserving longestStreak = 2
        const afterGap = computeUpdatedStreak({
            currentStreak: day2.currentStreak,
            longestStreak: day2.longestStreak,
            lastActiveLocalDate: day2.lastActiveLocalDate,
            activityLocalDate: '2026-12-28',
        });
        expect(afterGap.currentStreak).toBe(1);
        expect(afterGap.longestStreak).toBe(2);
    });

    it('returns live streak when active today or yesterday, and 0 when broken', () => {
        expect(
            getLiveStreak({
                currentStreak: 4,
                lastActiveLocalDate: '2026-12-27',
                todayLocalDate: '2026-12-27',
            }),
        ).toBe(4);

        expect(
            getLiveStreak({
                currentStreak: 4,
                lastActiveLocalDate: '2026-12-26',
                todayLocalDate: '2026-12-27',
            }),
        ).toBe(4);

        expect(
            getLiveStreak({
                currentStreak: 4,
                lastActiveLocalDate: '2026-12-25',
                todayLocalDate: '2026-12-27',
            }),
        ).toBe(0);
    });
});
