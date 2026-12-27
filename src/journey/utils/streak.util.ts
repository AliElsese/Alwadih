export const POINTS_PER_COMPLETED_DAY = 10;

export function isValidIanaTimezone(tz?: string | null): tz is string {
    if (!tz || typeof tz !== 'string') return false;
    const trimmed = tz.trim();
    if (!trimmed) return false;
    try {
        Intl.DateTimeFormat(undefined, { timeZone: trimmed });
        return true;
    } catch {
        return false;
    }
}

export function getLocalDateString(date: Date, timeZone: string): string {
    const safeTz = isValidIanaTimezone(timeZone) ? timeZone.trim() : 'UTC';
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: safeTz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(date);
}

export function getPreviousCalendarDate(localDate: string): string {
    const [year, month, day] = localDate.split('-').map(Number);
    const utcDate = new Date(Date.UTC(year, month - 1, day));
    utcDate.setUTCDate(utcDate.getUTCDate() - 1);
    return utcDate.toISOString().slice(0, 10);
}

export function computeUpdatedStreak(params: {
    currentStreak: number;
    longestStreak: number;
    lastCompletedLocalDate?: string | null;
    completionLocalDate: string;
}): {
    currentStreak: number;
    longestStreak: number;
    lastCompletedLocalDate: string;
    streakIncremented: boolean;
} {
    const { lastCompletedLocalDate, completionLocalDate } = params;
    let currentStreak = params.currentStreak || 0;
    let longestStreak = params.longestStreak || 0;
    let streakIncremented = false;

    if (!lastCompletedLocalDate) {
        currentStreak = 1;
        streakIncremented = true;
    } else if (lastCompletedLocalDate === completionLocalDate) {
        currentStreak = Math.max(currentStreak, 1);
    } else if (lastCompletedLocalDate === getPreviousCalendarDate(completionLocalDate)) {
        currentStreak = Math.max(currentStreak, 0) + 1;
        streakIncremented = true;
    } else {
        currentStreak = 1;
        streakIncremented = true;
    }

    longestStreak = Math.max(longestStreak, currentStreak);

    return {
        currentStreak,
        longestStreak,
        lastCompletedLocalDate: completionLocalDate,
        streakIncremented,
    };
}

export function getLiveStreak(params: {
    currentStreak: number;
    lastCompletedLocalDate?: string | null;
    todayLocalDate: string;
}): number {
    const { currentStreak, lastCompletedLocalDate, todayLocalDate } = params;
    if (!lastCompletedLocalDate || !currentStreak) return 0;

    if (
        lastCompletedLocalDate === todayLocalDate ||
        lastCompletedLocalDate === getPreviousCalendarDate(todayLocalDate)
    ) {
        return currentStreak;
    }

    return 0;
}
