import { describe, it, expect } from 'vitest';
import { buildPaginationMeta, resolvePagination } from './pagination.util.js';

describe('pagination.util', () => {
    it('disables pagination when neither page nor limit is provided', () => {
        const res = resolvePagination({});
        expect(res.enabled).toBe(false);
    });

    it('defaults limit to 10 when only page is provided', () => {
        const res = resolvePagination({ page: 3 });
        expect(res).toEqual({ enabled: true, page: 3, limit: 10, skip: 20 });
    });

    it('defaults page to 1 when only limit is provided', () => {
        const res = resolvePagination({ limit: 25 });
        expect(res).toEqual({ enabled: true, page: 1, limit: 25, skip: 0 });
    });

    it('builds accurate pagination metadata', () => {
        expect(buildPaginationMeta(35, 1, 10)).toEqual({
            page: 1,
            limit: 10,
            totalItems: 35,
            totalPages: 4,
            hasNextPage: true,
            hasPrevPage: false,
        });

        expect(buildPaginationMeta(35, 4, 10)).toEqual({
            page: 4,
            limit: 10,
            totalItems: 35,
            totalPages: 4,
            hasNextPage: false,
            hasPrevPage: true,
        });

        expect(buildPaginationMeta(0, 1, 10)).toEqual({
            page: 1,
            limit: 10,
            totalItems: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPrevPage: false,
        });
    });
});
