import { describe, expect, it } from 'vitest';
import { validate } from 'class-validator';
import {
    IsArabicText,
    IsEnglishText,
    isArabicText,
    isEnglishText,
} from './language-text.validator.js';

class SampleDto {
    @IsArabicText()
    nameAr!: string;

    @IsEnglishText()
    nameEn!: string;
}

describe('language-text.validator', () => {
    describe('isArabicText', () => {
        it('accepts Arabic letters, tashkeel, Arabic-Indic digits, spaces, and punctuation', () => {
            expect(isArabicText('الجزء الأول')).toBe(true);
            expect(isArabicText('اليوم ١ - قاعدة الكسر')).toBe(true);
            expect(isArabicText('قَاعِدَةُ الْكَسْرِ: (الدرس ٢)')).toBe(true);
            expect(isArabicText('**اقرأ**، ثم ردّد!')).toBe(true);
        });

        it('rejects English letters, Western digits (0-9), and non-Arabic strings', () => {
            expect(isArabicText('Part 1')).toBe(false);
            expect(isArabicText('الجزء 1')).toBe(false);
            expect(isArabicText('الجزء الأول Part')).toBe(false);
            expect(isArabicText('١٢٣')).toBe(false);
            expect(isArabicText('---')).toBe(false);
            expect(isArabicText('')).toBe(false);
            expect(isArabicText('   ')).toBe(false);
            expect(isArabicText(123)).toBe(false);
        });
    });

    describe('isEnglishText', () => {
        it('accepts English letters, Western digits (0-9), spaces, and punctuation', () => {
            expect(isEnglishText('Part 1')).toBe(true);
            expect(isEnglishText('Kasrah Rule - Arabic Alphabet (Lesson 2)')).toBe(true);
            expect(isEnglishText("Don't skip: read, listen & repeat!")).toBe(true);
        });

        it('rejects Arabic letters, Arabic-Indic digits (٠-٩), and non-English strings', () => {
            expect(isEnglishText('الجزء الأول')).toBe(false);
            expect(isEnglishText('Part ١')).toBe(false);
            expect(isEnglishText('Part 1 الجزء')).toBe(false);
            expect(isEnglishText('123')).toBe(false);
            expect(isEnglishText('---')).toBe(false);
            expect(isEnglishText('')).toBe(false);
            expect(isEnglishText('   ')).toBe(false);
            expect(isEnglishText(null)).toBe(false);
        });
    });

    describe('class-validator decorators', () => {
        it('passes for valid Arabic and English values', async () => {
            const dto = new SampleDto();
            dto.nameAr = 'اليوم ١';
            dto.nameEn = 'Day 1';
            const errors = await validate(dto);
            expect(errors).toHaveLength(0);
        });

        it('fails when languages or digits are mismatched', async () => {
            const dto = new SampleDto();
            dto.nameAr = 'اليوم 1';
            dto.nameEn = 'Day ١';
            const errors = await validate(dto);
            expect(errors).toHaveLength(2);
            expect(errors[0].property).toBe('nameAr');
            expect(errors[1].property).toBe('nameEn');
        });
    });
});
