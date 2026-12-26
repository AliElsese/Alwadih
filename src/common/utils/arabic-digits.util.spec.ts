import { describe, it, expect } from 'vitest';
import { AppLanguage } from '../i18n/language.decorator.js';
import {
    formatArabicDigitsInPayload,
    formatDigitsByLanguage,
    toArabicDigits,
    toEnglishDigits,
} from './arabic-digits.util.js';

describe('arabic-digits.util', () => {
    it('converts Western digits 0-9 to Arabic-Indic digits ٠-٩ and back', () => {
        expect(toArabicDigits('0123456789')).toBe('٠١٢٣٤٥٦٧٨٩');
        expect(toArabicDigits('الجزء الأول - 12 درس')).toBe('الجزء الأول - ١٢ درس');
        expect(toArabicDigits(5)).toBe('٥');

        expect(toEnglishDigits('٠١٢٣٤٥٦٧٨٩')).toBe('0123456789');
        expect(toEnglishDigits('Lesson ١٢ - Part ٢')).toBe('Lesson 12 - Part 2');
    });

    it('recursively formats only *Ar string keys in formatArabicDigitsInPayload while leaving *En, URLs, IDs, and numbers untouched', () => {
        const createdAt = new Date('2026-01-01T00:00:00.000Z');
        const payload = {
            id: '674123abc456def789012345',
            order: 1,
            createdAt,
            partNameAr: 'الجزء 1',
            partNameEn: 'Part 1',
            units: [
                {
                    labelAr: 'الجزء الأول - 3 دروس',
                    labelEn: 'Part 1 - 3 lessons',
                    previewImageUrl: 'https://media.alwadih.org/images/patterns/p1-s1.png',
                    blocks: [
                        {
                            data: {
                                descriptionAr: 'اليوم 2 من 7 أيام',
                                descriptionEn: 'Day 2 of 7 days',
                                audioUrl: 'https://media.alwadih.org/audio/letters/alef1.mp3',
                            },
                        },
                    ],
                },
            ],
        };

        const formatted = formatArabicDigitsInPayload(payload) as typeof payload;
        expect(formatted.id).toBe('674123abc456def789012345');
        expect(formatted.order).toBe(1);
        expect(formatted.createdAt).toBe(createdAt);
        expect(formatted.partNameAr).toBe('الجزء ١');
        expect(formatted.partNameEn).toBe('Part 1');
        expect(formatted.units[0].labelAr).toBe('الجزء الأول - ٣ دروس');
        expect(formatted.units[0].labelEn).toBe('Part 1 - 3 lessons');
        expect(formatted.units[0].previewImageUrl).toBe('https://media.alwadih.org/images/patterns/p1-s1.png');
        expect(formatted.units[0].blocks[0].data.descriptionAr).toBe('اليوم ٢ من ٧ أيام');
        expect(formatted.units[0].blocks[0].data.descriptionEn).toBe('Day 2 of 7 days');
        expect(formatted.units[0].blocks[0].data.audioUrl).toBe('https://media.alwadih.org/audio/letters/alef1.mp3');
    });

    it('formats GET response display strings and count fields according to Accept-Language while protecting non-count numbers and technical fields', () => {
        const payload = {
            id: '674123abc456def789012345',
            order: 2,
            count: 10,
            lessonsCount: 3,
            daysCount: 15,
            totalParts: 4,
            pattern: 'PATTERN_1',
            layoutType: 'GRID-5',
            createdAt: '2026-12-26T14:00:00.000Z',
            message: 'تم استرجاع 5 عناصر بنجاح',
            title: 'الدرس 1 - 3 خطوات',
            nameAr: 'الجزء 1',
            nameEn: 'Part ١',
            items: ['قاعدة 1', 'قاعدة 2'],
            pagination: { page: 1, limit: 10, totalItems: 25, totalPages: 3 },
            audio: {
                url: 'https://media.alwadih.org/audio/letters/alef1.mp3',
                name: 'alef1.mp3',
                duration: 1.5,
            },
        };

        const arResult = formatDigitsByLanguage(payload, AppLanguage.AR) as Record<string, unknown>;
        expect(arResult.id).toBe('674123abc456def789012345');
        expect(arResult.order).toBe(2);
        expect(arResult.count).toBe('١٠');
        expect(arResult.lessonsCount).toBe('٣');
        expect(arResult.daysCount).toBe('١٥');
        expect(arResult.totalParts).toBe('٤');
        expect(arResult.pagination).toEqual({ page: 1, limit: 10, totalItems: 25, totalPages: 3 });
        expect(arResult.pattern).toBe('PATTERN_1');
        expect(arResult.layoutType).toBe('GRID-5');
        expect(arResult.createdAt).toBe('2026-12-26T14:00:00.000Z');
        expect(arResult.message).toBe('تم استرجاع ٥ عناصر بنجاح');
        expect(arResult.title).toBe('الدرس ١ - ٣ خطوات');
        expect(arResult.nameAr).toBe('الجزء ١');
        expect(arResult.nameEn).toBe('Part 1');
        expect(arResult.items).toEqual(['قاعدة ١', 'قاعدة ٢']);
        expect(arResult.audio).toEqual({
            url: 'https://media.alwadih.org/audio/letters/alef1.mp3',
            name: 'alef1.mp3',
            duration: 1.5,
        });

        const enPayload = {
            ...payload,
            message: 'Retrieved ٥ items',
            title: 'Lesson ١ - ٣ steps',
            items: ['Rule ١', 'Rule ٢'],
        };
        const enResult = formatDigitsByLanguage(enPayload, AppLanguage.EN) as typeof payload;
        expect(enResult.count).toBe(10);
        expect(enResult.lessonsCount).toBe(3);
        expect(enResult.daysCount).toBe(15);
        expect(enResult.totalParts).toBe(4);
        expect(enResult.message).toBe('Retrieved 5 items');
        expect(enResult.title).toBe('Lesson 1 - 3 steps');
        expect(enResult.nameAr).toBe('الجزء ١');
        expect(enResult.nameEn).toBe('Part 1');
        expect(enResult.items).toEqual(['Rule 1', 'Rule 2']);
        expect(enResult.pattern).toBe('PATTERN_1');
        expect(enResult.layoutType).toBe('GRID-5');
    });

    it('safely unwraps Mongoose-like subdocuments with circular references without overflowing the stack', () => {
        const subdoc: Record<string, unknown> = {
            url: 'https://media.alwadih.org/audio/letters/alef.mp3',
            name: 'alef.mp3',
            duration: 1.5,
            toObject() {
                return { url: this.url, name: this.name, duration: this.duration };
            },
        };
        subdoc.$parent = subdoc; // circular ref like Mongoose subdocuments

        const formatted = formatArabicDigitsInPayload({
            nameAr: 'حرف 1',
            audio: subdoc,
        }) as { nameAr: string; audio: { url: string; name: string; duration: number } };

        expect(formatted.nameAr).toBe('حرف ١');
        expect(formatted.audio).toEqual({
            url: 'https://media.alwadih.org/audio/letters/alef.mp3',
            name: 'alef.mp3',
            duration: 1.5,
        });
    });
});
