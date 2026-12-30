import { AppLanguage } from '../i18n/language.decorator.js';

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const WESTERN_DIGIT_REGEX = /[0-9]/;
const WESTERN_DIGIT_GLOBAL_REGEX = /[0-9]/g;
const ARABIC_DIGIT_REGEX = /[٠-٩]/;
const ARABIC_DIGIT_GLOBAL_REGEX = /[٠-٩]/g;

/**
 * Numeric count keys returned by GET endpoints whose digits should be formatted
 * as Arabic-Indic digits (string) when `Accept-Language: ar` is requested,
 * while remaining standard JSON numbers for `en`.
 */
const COUNT_KEYS: ReadonlySet<string> = new Set([
    'count',
    'daysCount',
    'lessonsCount',
    'unitsCount',
    'stepsCount',
    'layoutTypesCount',
    'totalParts',
    'totalUnits',
    'totalLessons',
    'totalSteps',
    'totalDaySteps',
]);

/**
 * Keys whose string values are technical identifiers, URLs, enums, or timestamps
 * and must never have their digits converted.
 */
const TECHNICAL_KEYS: ReadonlySet<string> = new Set([
    'id',
    '_id',
    'email',
    'url',
    'audioUrl',
    'previewImageUrl',
    'avatar',
    'pattern',
    'layoutType',
    'phaseType',
    'type',
    'variant',
    'role',
    'status',
    'language',
    'fontSize',
    'appearance',
    'code',
    'target',
    'version',
    'date',
    'timeZone',
    'utcOffset',
    'localTime',
    'iso',
    'source',
    'method',
    'madhab',
    'time',
    'mode',
    'prayer',
    'recurrence',
    'calculationMethod',
    'scheduleStatus',
    'permissionState',
    'notificationPermission',
    'platform',
    'deviceId',
    'pushToken',
    'createdAt',
    'updatedAt',
    'lastUpdated',
    'expiresAt',
    'accessToken',
    'refreshToken',
    'token',
    'resetToken',
]);

function isTechnicalKey(key: string): boolean {
    return (
        TECHNICAL_KEYS.has(key) ||
        key.endsWith('Id') ||
        key.endsWith('Url') ||
        key.endsWith('At') ||
        key.endsWith('Token')
    );
}

function isTechnicalStringValue(value: string): boolean {
    return (
        /^https?:\/\//i.test(value) ||
        /^asset:/i.test(value) ||
        /^file:/i.test(value) ||
        /^[0-9a-f]{24}$/i.test(value) || // MongoDB ObjectId
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value) || // ISO 8601 timestamp
        /^PATTERN_\d+$/.test(value) ||
        /^GRID-\d+$/.test(value) ||
        /\.(mp3|wav|m4a|ogg|aac|webm|png|jpe?g|webp|svg)$/i.test(value) // media filenames
    );
}

/**
 * Converts Western digits (0-9) inside a string or number to Arabic-Indic digits (٠-٩).
 */
export function toArabicDigits(input: string | number): string {
    const str = String(input);
    if (!WESTERN_DIGIT_REGEX.test(str)) {
        return str;
    }
    return str.replace(WESTERN_DIGIT_GLOBAL_REGEX, (d) => ARABIC_INDIC_DIGITS[Number(d)]);
}

/**
 * Converts Arabic-Indic digits (٠-٩) inside a string or number to Western digits (0-9).
 */
export function toEnglishDigits(input: string | number): string {
    const str = String(input);
    if (!ARABIC_DIGIT_REGEX.test(str)) {
        return str;
    }
    return str.replace(ARABIC_DIGIT_GLOBAL_REGEX, (d) => String(d.charCodeAt(0) - 0x0660));
}

function formatDisplayString(value: string, key: string | undefined, lang: AppLanguage): string {
    if (key && isTechnicalKey(key)) {
        return value;
    }
    if (isTechnicalStringValue(value)) {
        return value;
    }
    if (key?.endsWith('Ar')) {
        return toArabicDigits(value);
    }
    if (key?.endsWith('En')) {
        return toEnglishDigits(value);
    }
    return lang === AppLanguage.AR ? toArabicDigits(value) : toEnglishDigits(value);
}

/**
 * Recursively walks any GET response payload and formats digits inside display-text strings
 * according to the requested language (`ar` -> ٠-٩, `en` -> 0-9):
 * - `*Ar` string keys always get Arabic-Indic digits (٠-٩).
 * - `*En` string keys always get Western digits (0-9).
 * - Other non-technical display strings (and string arrays) follow `lang`.
 * - JSON `number` values, IDs, URLs, ISO dates, media filenames, and enums (`PATTERN_1`, `GRID-5`) are untouched.
 */
export function formatDigitsByLanguage(
    node: unknown,
    lang: AppLanguage,
    seen?: WeakSet<object>,
    parentKey?: string,
): unknown {
    if (node === null || node === undefined) {
        return node;
    }

    if (typeof node === 'string') {
        return formatDisplayString(node, parentKey, lang);
    }

    if (typeof node !== 'object') {
        return node;
    }

    if (node instanceof Date || node instanceof RegExp || Buffer.isBuffer(node)) {
        return node;
    }

    const visited = seen ?? new WeakSet<object>();
    if (visited.has(node)) {
        return node;
    }
    visited.add(node);

    if (Array.isArray(node)) {
        let changed = false;
        let out: unknown[] | undefined;
        for (let i = 0; i < node.length; i++) {
            const orig = node[i];
            const next = formatDigitsByLanguage(orig, lang, visited, parentKey);
            if (next !== orig) {
                if (!changed) {
                    changed = true;
                    out = node.slice();
                }
                out![i] = next;
            }
        }
        return changed ? out : node;
    }

    const maybeMongoose = node as { toObject?: () => unknown };
    if (typeof maybeMongoose.toObject === 'function') {
        const plain = maybeMongoose.toObject();
        if (plain && typeof plain === 'object' && plain !== node) {
            return formatDigitsByLanguage(plain, lang, visited, parentKey);
        }
    }

    const proto = Object.getPrototypeOf(node);
    if (proto !== Object.prototype && proto !== null) {
        return node;
    }

    const record = node as Record<string, unknown>;
    let changed = false;
    let out: Record<string, unknown> | undefined;

    for (const key in record) {
        if (!Object.prototype.hasOwnProperty.call(record, key)) continue;
        const value = record[key];
        let next = value;

        if (typeof value === 'string') {
            next = formatDisplayString(value, key, lang);
        } else if (typeof value === 'number' && lang === AppLanguage.AR && COUNT_KEYS.has(key)) {
            next = toArabicDigits(value);
        } else if (value !== null && typeof value === 'object') {
            next = formatDigitsByLanguage(value, lang, visited, key);
        }

        if (next !== value) {
            if (!changed) {
                changed = true;
                out = { ...record };
            }
            out![key] = next;
        }
    }

    return changed ? out : node;
}

/**
 * Recursively walks any response payload and converts Western digits (0-9) to Arabic-Indic digits (٠-٩)
 * inside every string value whose key ends with `Ar` (e.g. nameAr, partNameAr, labelAr, hintAr, descriptionAr).
 * Uses copy-on-write so payloads without `*Ar` digits incur zero extra object/array allocations.
 * Safely handles Mongoose documents/subdocuments, ObjectIds, Dates, Buffers, and circular references.
 */
export function formatArabicDigitsInPayload(node: unknown, seen?: WeakSet<object>): unknown {
    if (node === null || node === undefined || typeof node !== 'object') {
        return node;
    }

    if (node instanceof Date || node instanceof RegExp || Buffer.isBuffer(node)) {
        return node;
    }

    const visited = seen ?? new WeakSet<object>();
    if (visited.has(node)) {
        return node;
    }
    visited.add(node);

    if (Array.isArray(node)) {
        let changed = false;
        let out: unknown[] | undefined;
        for (let i = 0; i < node.length; i++) {
            const orig = node[i];
            const next = formatArabicDigitsInPayload(orig, visited);
            if (next !== orig) {
                if (!changed) {
                    changed = true;
                    out = node.slice();
                }
                out![i] = next;
            }
        }
        return changed ? out : node;
    }

    // Unwrap Mongoose documents / subdocuments cleanly without walking circular internal fields ($__, $parent)
    const maybeMongoose = node as { toObject?: () => unknown };
    if (typeof maybeMongoose.toObject === 'function') {
        const plain = maybeMongoose.toObject();
        if (plain && typeof plain === 'object' && plain !== node) {
            return formatArabicDigitsInPayload(plain, visited);
        }
    }

    // Leave non-plain class instances (e.g., BSON ObjectId) untouched
    const proto = Object.getPrototypeOf(node);
    if (proto !== Object.prototype && proto !== null) {
        return node;
    }

    const record = node as Record<string, unknown>;
    let changed = false;
    let out: Record<string, unknown> | undefined;

    for (const key in record) {
        if (!Object.prototype.hasOwnProperty.call(record, key)) continue;
        const value = record[key];
        let next = value;

        if (key.endsWith('Ar') && typeof value === 'string') {
            next = toArabicDigits(value);
        } else if (value !== null && typeof value === 'object') {
            next = formatArabicDigitsInPayload(value, visited);
        }

        if (next !== value) {
            if (!changed) {
                changed = true;
                out = { ...record };
            }
            out![key] = next;
        }
    }

    return changed ? out : node;
}
