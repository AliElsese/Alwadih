import { BadRequestException, type ArgumentsHost } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ValidationI18nFilter } from './validation-i18n.filter.js';
import { translateValidationMessageToArabic } from '../i18n/validation-messages.ar.js';

function createMockHost(acceptLanguage?: string) {
    const json = vi.fn();
    const status = vi.fn().mockReturnValue({ json });
    const host = {
        switchToHttp: () => ({
            getRequest: () => ({
                headers: acceptLanguage ? { 'accept-language': acceptLanguage } : {},
            }),
            getResponse: () => ({ status }),
        }),
    } as unknown as ArgumentsHost;

    return { host, status, json };
}

describe('ValidationI18nFilter & validation-messages.ar', () => {
    describe('translateValidationMessageToArabic', () => {
        it('translates exact DTO validation messages into Arabic', () => {
            expect(
                translateValidationMessageToArabic(
                    'Arabic part name must contain Arabic text only.',
                ),
            ).toBe('يجب أن يحتوي اسم الجزء بالعربية على نص عربي فقط.');

            expect(
                translateValidationMessageToArabic(
                    'English part name must contain English text only.',
                ),
            ).toBe('يجب أن يحتوي اسم الجزء بالإنجليزية على نص إنجليزي فقط.');

            expect(
                translateValidationMessageToArabic('Please provide a valid email address.'),
            ).toBe('يرجى إدخال بريد إلكتروني صحيح.');

            expect(
                translateValidationMessageToArabic('Password must be at least 10 characters long.'),
            ).toBe('يجب أن تتكون كلمة المرور من 10 أحرف على الأقل.');
        });

        it('translates nested step, block, and forbidNonWhitelisted messages', () => {
            expect(
                translateValidationMessageToArabic(
                    'steps.0.Arabic tab name must contain Arabic text only.',
                ),
            ).toBe('الخطوة 1: يجب أن يحتوي اسم التبويب بالعربية على نص عربي فقط.');

            expect(
                translateValidationMessageToArabic(
                    'Step #2: data.blocks[0] (BANNER): data.descriptionAr must contain Arabic text only.',
                ),
            ).toBe(
                'الخطوة 2: البلوك 1 (BANNER): يجب أن يحتوي الوصف بالعربية على نص عربي فقط.',
            );

            expect(
                translateValidationMessageToArabic(
                    'steps[0]: data.blocks[0] (GRID-2): data.items[0].text is required and must be a non-empty string (Arabic letter).',
                ),
            ).toBe(
                'الخطوة 1: البلوك 1 (GRID-2): النص في العنصر 1 مطلوب ويجب أن يكون نصاً غير فارغ.',
            );

            expect(
                translateValidationMessageToArabic(
                    'steps[0]: data.blocks is required and must be a non-empty array for BLOCKS layout.',
                ),
            ).toBe('الخطوة 1: يجب إضافة بلوك واحد على الأقل داخل الخطوة.');

            expect(
                translateValidationMessageToArabic(
                    'steps[0].id (674123abc456def789012350): Duplicate step id in payload.',
                ),
            ).toBe('الخطوة 1: معرّف الخطوة مكرر في الطلب.');

            expect(
                translateValidationMessageToArabic(
                    'steps[0]: data.blocks[0] (BANNER): data.descriptionAr is required for BANNER variant DESCRIPTION_ONLY.',
                ),
            ).toBe(
                'الخطوة 1: البلوك 1 (BANNER): الوصف بالعربية مطلوب لهذا النوع من BANNER.',
            );

            expect(
                translateValidationMessageToArabic(
                    'steps[0]: data.blocks[1] (TRANSFORM-TABLE): data.rows[0].cells[2].text is required and must be a non-empty string.',
                ),
            ).toBe(
                'الخطوة 1: البلوك 2 (TRANSFORM-TABLE): النص في الصف 1 العمود 3 مطلوب ويجب أن يكون نصاً غير فارغ.',
            );

            expect(
                translateValidationMessageToArabic(
                    'Missing uploaded audio file for placeholder "file:audio_0".',
                ),
            ).toBe('يرجى إرفاق الملف الصوتي المطلوب.');

            expect(
                translateValidationMessageToArabic(
                    'steps[0]: هذا التخطيط غير مسموح به (PATTERN_1 allows: BLOCKS)',
                ),
            ).toBe('الخطوة 1: هذا التخطيط غير مسموح به (المسموح: BLOCKS)');

            expect(
                translateValidationMessageToArabic('property extraField should not exist'),
            ).toBe('تم إرسال حقل غير مسموح به في الطلب.');
        });

        it('preserves already-Arabic messages unchanged', () => {
            const existingAr = 'رقم الترتيب غير متسلسل. الترتيب المتوقع هو 3.';
            expect(translateValidationMessageToArabic(existingAr)).toBe(existingAr);
        });
    });

    describe('ValidationI18nFilter', () => {
        const filter = new ValidationI18nFilter();

        it('returns English messages untouched when Accept-Language is en or omitted', () => {
            const exception = new BadRequestException({
                statusCode: 400,
                message: [
                    'Arabic part name must contain Arabic text only.',
                    'Order must be at least 1.',
                ],
                error: 'Bad Request',
            });

            const { host, status, json } = createMockHost('en');
            filter.catch(exception, host);

            expect(status).toHaveBeenCalledWith(400);
            expect(json).toHaveBeenCalledWith({
                statusCode: 400,
                message: [
                    'Arabic part name must contain Arabic text only.',
                    'Order must be at least 1.',
                ],
                error: 'Bad Request',
            });
        });

        it('translates array messages and preserves extra fields when Accept-Language is ar', () => {
            const exception = new BadRequestException({
                statusCode: 400,
                message: [
                    'Arabic part name must contain Arabic text only.',
                    'Order must be at least 1.',
                ],
                error: 'Bad Request',
                code: 'VALIDATION_ERROR',
            });

            const { host, status, json } = createMockHost('ar-EG,ar;q=0.9');
            filter.catch(exception, host);

            expect(status).toHaveBeenCalledWith(400);
            expect(json).toHaveBeenCalledWith({
                statusCode: 400,
                message: [
                    'يجب أن يحتوي اسم الجزء بالعربية على نص عربي فقط.',
                    'يجب أن يكون الترتيب 1 على الأقل.',
                ],
                error: 'Bad Request',
                code: 'VALIDATION_ERROR',
            });
        });

        it('translates single-string BadRequestException messages when Accept-Language is ar', () => {
            const exception = new BadRequestException(
                'data.blocks[0] (BANNER): data.descriptionEn must contain English text only.',
            );

            const { host, status, json } = createMockHost('ar');
            filter.catch(exception, host);

            expect(status).toHaveBeenCalledWith(400);
            expect(json).toHaveBeenCalledWith({
                statusCode: 400,
                message:
                    'البلوك 1 (BANNER): يجب أن يحتوي الوصف بالإنجليزية على نص إنجليزي فقط.',
                error: 'Bad Request',
            });
        });
    });
});
