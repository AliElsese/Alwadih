import { Injectable } from '@nestjs/common';

interface CacheEntry {
    value: unknown;
    expiresAt: number;
}

export const CACHE_TTL_MS = {
    LETTERS: 10 * 60 * 1000,       // 10 minutes (invalidated on PATCH /letters/:id/audio)
    CONTENT: 10 * 60 * 1000,       // 10 minutes (public FAQ & Privacy Policy)
    CURRICULUM: 5 * 60 * 1000,     // 5 minutes (invalidated on every curriculum write)
    STATIC: 60 * 60 * 1000,        // 1 hour (static pattern & layout samples)
    PRAYER_TIMES: 12 * 60 * 60 * 1000, // 12 hours (deterministic date+location prayer times)
    TOKEN_VERSION: 60 * 1000,      // 60 seconds (invalidated immediately on logout)
} as const;

export const CACHE_PREFIX = {
    LETTERS: 'letters:',
    CONTENT: 'content:',
    CURRICULUM: 'curriculum:',
    STATIC: 'static:',
    PRAYER_TIMES: 'prayer-times:',
    TOKEN_VERSION: 'auth:tv:',
} as const;

const MAX_CACHE_ENTRIES = 500;

@Injectable()
export class AppCacheService {
    private readonly store = new Map<string, CacheEntry>();
    private readonly inflight = new Map<string, Promise<unknown>>();

    get<T>(key: string): T | undefined {
        const entry = this.store.get(key);
        if (!entry) return undefined;

        if (Date.now() >= entry.expiresAt) {
            this.store.delete(key);
            return undefined;
        }

        // Refresh insertion order for lightweight LRU behavior
        this.store.delete(key);
        this.store.set(key, entry);
        return entry.value as T;
    }

    set<T>(key: string, value: T, ttlMs: number): void {
        if (ttlMs <= 0) return;

        if (this.store.has(key)) {
            this.store.delete(key);
        } else if (this.store.size >= MAX_CACHE_ENTRIES) {
            const oldestKey = this.store.keys().next().value;
            if (oldestKey !== undefined) {
                this.store.delete(oldestKey);
            }
        }

        this.store.set(key, {
            value,
            expiresAt: Date.now() + ttlMs,
        });
    }

    /**
     * Returns cached value or executes `loader` once (deduplicating concurrent in-flight misses).
     */
    async getOrSet<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
        const cached = this.get<T>(key);
        if (cached !== undefined) {
            return cached;
        }

        const existingPromise = this.inflight.get(key) as Promise<T> | undefined;
        if (existingPromise) {
            return existingPromise;
        }

        const promise = loader()
            .then((result) => {
                this.set(key, result, ttlMs);
                return result;
            })
            .finally(() => {
                this.inflight.delete(key);
            });

        this.inflight.set(key, promise);
        return promise;
    }

    delete(key: string): void {
        this.store.delete(key);
        this.inflight.delete(key);
    }

    invalidatePrefix(prefix: string): void {
        for (const key of this.store.keys()) {
            if (key.startsWith(prefix)) {
                this.store.delete(key);
            }
        }
        for (const key of this.inflight.keys()) {
            if (key.startsWith(prefix)) {
                this.inflight.delete(key);
            }
        }
    }

    invalidateCurriculum(): void {
        this.invalidatePrefix(CACHE_PREFIX.CURRICULUM);
    }

    invalidateLetters(): void {
        this.invalidatePrefix(CACHE_PREFIX.LETTERS);
    }

    invalidateContent(): void {
        this.invalidatePrefix(CACHE_PREFIX.CONTENT);
    }

    invalidateTokenVersion(userId: string): void {
        this.delete(`${CACHE_PREFIX.TOKEN_VERSION}${userId}`);
    }

    clear(): void {
        this.store.clear();
        this.inflight.clear();
    }
}
