import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Request } from 'express';
import { Observable, map } from 'rxjs';
import { parseLanguage } from '../i18n/language.decorator.js';
import {
    formatArabicDigitsInPayload,
    formatDigitsByLanguage,
} from '../utils/arabic-digits.util.js';

@Injectable()
export class ArabicDigitsInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const request = context.switchToHttp().getRequest<Request | undefined>();
        const isGet = request?.method?.toUpperCase() === 'GET';
        const lang = parseLanguage(request?.headers?.['accept-language']);

        return next.handle().pipe(
            map((data) =>
                isGet
                    ? formatDigitsByLanguage(data, lang)
                    : formatArabicDigitsInPayload(data),
            ),
        );
    }
}
