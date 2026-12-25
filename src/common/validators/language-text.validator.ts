import { registerDecorator, ValidationArguments, ValidationOptions } from 'class-validator';

/**
 * Arabic text: requires at least one Arabic letter, allows Arabic script/tashkeel,
 * Arabic-Indic digits (٠-٩), whitespace, and common punctuation.
 * Rejects Latin/English letters and Western digits (0-9).
 */
export const ARABIC_TEXT_REGEX =
    /^(?=.*[\u0621-\u064A\u0671-\u06D3])[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\s.,:;!?()[\]{}\-–—/\\'"«»*_+&]+$/;

/**
 * English text: requires at least one Latin letter (A-Z / a-z), allows Western digits (0-9),
 * whitespace, and common punctuation.
 * Rejects Arabic letters and Arabic-Indic digits (٠-٩).
 */
export const ENGLISH_TEXT_REGEX =
    /^(?=.*[A-Za-z])[A-Za-z0-9\s.,:;!?()[\]{}\-–—/\\'"‘’“”*_+&]+$/;

export function isArabicText(value: unknown): boolean {
    return typeof value === 'string' && ARABIC_TEXT_REGEX.test(value.trim());
}

export function isEnglishText(value: unknown): boolean {
    return typeof value === 'string' && ENGLISH_TEXT_REGEX.test(value.trim());
}

export function IsArabicText(validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            name: 'isArabicText',
            target: object.constructor,
            propertyName,
            options: {
                message: (args: ValidationArguments) =>
                    `${args.property} must contain Arabic text and Arabic digits only.`,
                ...validationOptions,
            },
            validator: {
                validate(value: unknown) {
                    return isArabicText(value);
                },
            },
        });
    };
}

export function IsEnglishText(validationOptions?: ValidationOptions) {
    return function (object: object, propertyName: string) {
        registerDecorator({
            name: 'isEnglishText',
            target: object.constructor,
            propertyName,
            options: {
                message: (args: ValidationArguments) =>
                    `${args.property} must contain English text and English digits only.`,
                ...validationOptions,
            },
            validator: {
                validate(value: unknown) {
                    return isEnglishText(value);
                },
            },
        });
    };
}
