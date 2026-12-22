import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';
import { formatArabicDigitsInPayload } from '../utils/arabic-digits.util.js';

@Injectable()
export class ArabicDigitsInterceptor implements NestInterceptor {
    intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
        return next.handle().pipe(map((data) => formatArabicDigitsInPayload(data)));
    }
}
