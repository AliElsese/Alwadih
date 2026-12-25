import {
    ArgumentsHost,
    BadRequestException,
    Catch,
    ExceptionFilter,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AppLanguage, parseLanguage } from '../i18n/language.decorator.js';
import { translateValidationMessageToArabic } from '../i18n/validation-messages.ar.js';

/**
 * Global filter that localizes `BadRequestException` validation messages
 * (from NestJS `ValidationPipe` / `class-validator` and `step-layout.validator.ts`)
 * into Arabic whenever `Accept-Language: ar` is sent, while preserving exact
 * English responses and response structure for `en` or omitted headers.
 */
@Catch(BadRequestException)
export class ValidationI18nFilter implements ExceptionFilter {
    catch(exception: BadRequestException, host: ArgumentsHost): void {
        const ctx = host.switchToHttp();
        const request = ctx.getRequest<Request>();
        const response = ctx.getResponse<Response>();
        const status = exception.getStatus();
        const rawBody = exception.getResponse();

        const lang = parseLanguage(request?.headers?.['accept-language']);
        if (lang !== AppLanguage.AR) {
            response.status(status).json(rawBody);
            return;
        }

        if (typeof rawBody === 'string') {
            response.status(status).json({
                statusCode: status,
                message: translateValidationMessageToArabic(rawBody),
                error: 'Bad Request',
            });
            return;
        }

        if (rawBody && typeof rawBody === 'object') {
            const body = { ...(rawBody as Record<string, unknown>) };
            if (Array.isArray(body.message)) {
                body.message = body.message.map((entry) =>
                    typeof entry === 'string'
                        ? translateValidationMessageToArabic(entry)
                        : entry,
                );
            } else if (typeof body.message === 'string') {
                body.message = translateValidationMessageToArabic(body.message);
            }
            response.status(status).json(body);
            return;
        }

        response.status(status).json(rawBody);
    }
}
