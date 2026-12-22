import { describe, it, expect } from 'vitest';
import { formatArabicDigitsInPayload, toArabicDigits } from './arabic-digits.util.js';

describe('arabic-digits.util', () => {
    it('converts Western digits 0-9 to Arabic-Indic digits ٠-٩', () => {
        expect(toArabicDigits('0123456789')).toBe('٠١٢٣٤٥٦٧٨٩');
        expect(toArabicDigits('الجزء الأول - 12 درس')).toBe('الجزء الأول - ١٢ درس');
        expect(toArabicDigits(5)).toBe('٥');
    });

    it('recursively formats only *Ar string keys while leaving *En, URLs, IDs, and numbers untouched', () => {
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
