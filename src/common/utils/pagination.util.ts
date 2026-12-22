import { PaginationQueryDto } from '../dto/pagination-query.dto.js';

export interface PaginationParams {
    enabled: boolean;
    page: number;
    limit: number;
    skip: number;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;

/**
 * Resolves optional `page` / `limit` query parameters.
 * When both are omitted, returns `enabled: false` so callers return the full list (backwards-compatible).
 */
export function resolvePagination(query?: PaginationQueryDto): PaginationParams {
    const enabled = query?.page !== undefined || query?.limit !== undefined;
    const page = query?.page ?? DEFAULT_PAGE;
    const limit = query?.limit ?? DEFAULT_LIMIT;
    return {
        enabled,
        page,
        limit,
        skip: (page - 1) * limit,
    };
}

/**
 * Builds the standardized `pagination` response metadata object.
 */
export function buildPaginationMeta(totalItems: number, page: number, limit: number): PaginationMeta {
    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);
    return {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1 && totalPages > 0,
    };
}
