import { describe, it, expect, vi } from 'vitest';
import { AppCacheService, CACHE_PREFIX } from './app-cache.service.js';

describe('AppCacheService', () => {
    it('caches values, deduplicates concurrent misses, and invalidates by prefix', async () => {
        const cache = new AppCacheService();
        const loader = vi.fn().mockImplementation(async () => {
            await new Promise((r) => setTimeout(r, 10));
            return { items: [1, 2, 3] };
        });

        const [a, b] = await Promise.all([
            cache.getOrSet(`${CACHE_PREFIX.CURRICULUM}parts:all`, 5000, loader),
            cache.getOrSet(`${CACHE_PREFIX.CURRICULUM}parts:all`, 5000, loader),
        ]);

        expect(loader).toHaveBeenCalledTimes(1);
        expect(a).toEqual({ items: [1, 2, 3] });
        expect(b).toEqual({ items: [1, 2, 3] });

        cache.set(`${CACHE_PREFIX.LETTERS}all`, ['أ'], 5000);
        cache.invalidateCurriculum();

        expect(cache.get(`${CACHE_PREFIX.CURRICULUM}parts:all`)).toBeUndefined();
        expect(cache.get(`${CACHE_PREFIX.LETTERS}all`)).toEqual(['أ']);
    });

    it('expires entries after TTL', async () => {
        const cache = new AppCacheService();
        cache.set('k1', 'v1', 15);
        expect(cache.get('k1')).toBe('v1');
        await new Promise((r) => setTimeout(r, 25));
        expect(cache.get('k1')).toBeUndefined();
    });
});
