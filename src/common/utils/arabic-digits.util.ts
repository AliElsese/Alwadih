const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;
const WESTERN_DIGIT_REGEX = /[0-9]/;
const WESTERN_DIGIT_GLOBAL_REGEX = /[0-9]/g;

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
