import { applyDecorators } from '@nestjs/common';
import {
    ApiBearerAuth,
    ApiHeader,
    ApiResponse,
} from '@nestjs/swagger';

/**
 * Documents the optional Accept-Language header supported across endpoints.
 */
export function ApiLanguageHeader() {
    return ApiHeader({
        name: 'Accept-Language',
        required: false,
        description: 'Preferred response language (`ar` or `en`). Defaults to `en`.',
        schema: {
            type: 'string',
            enum: ['en', 'ar'],
            default: 'en',
        },
    });
}

/**
 * Documents a standard NestJS HTTP error response payload.
 */
export function ApiErrorResponse(
    status: number,
    description: string,
    exampleMessage: string | string[],
    exampleError: string,
) {
    return ApiResponse({
        status,
        description,
        schema: {
            type: 'object',
            properties: {
                statusCode: { type: 'number', example: status },
                message: Array.isArray(exampleMessage)
                    ? { type: 'array', items: { type: 'string' }, example: exampleMessage }
                    : { type: 'string', example: exampleMessage },
                error: { type: 'string', example: exampleError },
            },
        },
    });
}

/**
 * Documents standard 400 Validation Error response.
 */
export function ApiValidationErrorResponse(
    exampleMessages: string[] = ['Validation failed for one or more fields.'],
) {
    return ApiErrorResponse(
        400,
        'Bad Request — Validation error or invalid parameter/payload',
        exampleMessages,
        'Bad Request',
    );
}

/**
 * Documents Bearer JWT authentication and 401 Unauthorized response.
 */
export function ApiProtectedAuth() {
    return applyDecorators(
        ApiBearerAuth('JWT-auth'),
        ApiErrorResponse(
            401,
            'Unauthorized — Missing, invalid, expired, or logged-out JWT token',
            'Unauthorized',
            'Unauthorized',
        ),
    );
}

/**
 * Documents Admin-only authorization (Bearer JWT + ADMIN role).
 */
export function ApiAdminAuth() {
    return applyDecorators(
        ApiProtectedAuth(),
        ApiErrorResponse(
            403,
            'Forbidden — Requires ADMIN role',
            'Forbidden resource',
            'Forbidden',
        ),
    );
}

/**
 * Documents User-only authorization (Bearer JWT + USER role).
 */
export function ApiUserAuth() {
    return applyDecorators(
        ApiProtectedAuth(),
        ApiErrorResponse(
            403,
            'Forbidden — Requires USER role',
            'Forbidden resource',
            'Forbidden',
        ),
    );
}
