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
 */
export function formatArabicDigitsInPayload(node: unknown): unknown {
    if (node === null || node === undefined || typeof node !== 'object') {
        return node;
    }

    if (node instanceof Date) {
        return node;
    }

    if (Array.isArray(node)) {
        return node.map((item) => formatArabicDigitsInPayload(item));
    }

    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
        if (key.endsWith('Ar') && typeof value === 'string') {
            out[key] = toArabicDigits(value);
        } else if (value && typeof value === 'object') {
            out[key] = formatArabicDigitsInPayload(value);
        } else {
            out[key] = value;
        }
    }
    return out;
}
