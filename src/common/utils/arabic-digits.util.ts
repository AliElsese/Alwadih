const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

/**
 * Converts Western digits (0-9) inside a string or number to Arabic-Indic digits (٠-٩).
 */
export function toArabicDigits(input: string | number): string {
    return String(input).replace(/[0-9]/g, (d) => ARABIC_INDIC_DIGITS[Number(d)]);
}

/**
 * Recursively walks any response payload and converts Western digits (0-9) to Arabic-Indic digits (٠-٩)
 * inside every string value whose key ends with `Ar` (e.g. nameAr, partNameAr, labelAr, hintAr, descriptionAr).
 * Safely handles Mongoose documents/subdocuments, ObjectIds, Dates, Buffers, and circular references.
 */
export function formatArabicDigitsInPayload(node: unknown, seen = new WeakSet<object>()): unknown {
    if (node === null || node === undefined || typeof node !== 'object') {
        return node;
    }

    if (node instanceof Date || node instanceof RegExp || Buffer.isBuffer(node)) {
        return node;
    }

    if (seen.has(node)) {
        return node;
    }
    seen.add(node);

    if (Array.isArray(node)) {
        return node.map((item) => formatArabicDigitsInPayload(item, seen));
    }

    // Unwrap Mongoose documents / subdocuments cleanly without walking circular internal fields ($__, $parent)
    const maybeMongoose = node as { toObject?: () => unknown };
    if (typeof maybeMongoose.toObject === 'function') {
        const plain = maybeMongoose.toObject();
        if (plain && typeof plain === 'object' && plain !== node) {
            return formatArabicDigitsInPayload(plain, seen);
        }
    }

    // Leave non-plain class instances (e.g., BSON ObjectId) untouched
    const proto = Object.getPrototypeOf(node);
    if (proto !== Object.prototype && proto !== null) {
        return node;
    }

    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        if (key.endsWith('Ar') && typeof value === 'string') {
            out[key] = toArabicDigits(value);
        } else if (value && typeof value === 'object') {
            out[key] = formatArabicDigitsInPayload(value, seen);
        } else {
            out[key] = value;
        }
    }
    return out;
}
