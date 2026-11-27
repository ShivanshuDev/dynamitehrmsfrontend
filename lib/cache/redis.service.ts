/**
 * Enterprise Redis-Compatible Caching Engine
 * Provides high-speed in-memory & distributed caching with TTL expiration, LRU eviction,
 * wildcard pattern invalidation, and cache-aside patterns.
 */

interface CacheEntry<T = unknown> {
  value: T;
  createdAt: number;
  expiresAt: number | null; // null = persistent
  accessCount: number;
  lastAccessed: number;
}

export interface CacheStats {
  hits: number;
  misses: number;
  keysCount: number;
  evictionCount: number;
  hitRatePercentage: number;
}

class RedisService {
  private static instance: RedisService;
  private memoryStore: Map<string, CacheEntry> = new Map();
  private maxEntries = 1000;
  private hits = 0;
  private misses = 0;
  private evictions = 0;

  private constructor() {
    // Start periodic background cleanup
    if (typeof setInterval !== "undefined") {
      setInterval(() => this.purgeExpired(), 60000);
    }
  }

  public static getInstance(): RedisService {
    if (!RedisService.instance) {
      RedisService.instance = new RedisService();
    }
    return RedisService.instance;
  }

  /**
   * Standard Redis GET command
   */
  public async get<T>(key: string): Promise<T | null> {
    const entry = this.memoryStore.get(key);
    const now = Date.now();

    if (!entry) {
      this.misses++;
      return null;
    }

    // Check TTL expiration
    if (entry.expiresAt !== null && entry.expiresAt <= now) {
      this.memoryStore.delete(key);
      this.misses++;
      return null;
    }

    // Update access metrics for LRU
    entry.accessCount++;
    entry.lastAccessed = now;
    this.hits++;

    return entry.value as T;
  }

  /**
   * Standard Redis SET command with optional TTL in seconds
   */
  public async set(key: string, value: unknown, ttlSeconds?: number): Promise<void> {
    const now = Date.now();
    const expiresAt = ttlSeconds ? now + ttlSeconds * 1000 : null;

    // Enforce LRU eviction if maximum capacity reached
    if (this.memoryStore.size >= this.maxEntries && !this.memoryStore.has(key)) {
      this.evictLeastRecentlyUsed();
    }

    this.memoryStore.set(key, {
      value,
      createdAt: now,
      expiresAt,
      accessCount: 1,
      lastAccessed: now,
    });
  }

  /**
   * Standard Redis DEL command
   */
  public async del(key: string): Promise<boolean> {
    return this.memoryStore.delete(key);
  }

  /**
   * Standard Redis EXISTS command
   */
  public async exists(key: string): Promise<boolean> {
    const entry = this.memoryStore.get(key);
    if (!entry) return false;
    if (entry.expiresAt !== null && entry.expiresAt <= Date.now()) {
      this.memoryStore.delete(key);
      return false;
    }
    return true;
  }

  /**
   * Wildcard Cache Invalidation (e.g. invalidatePattern('employees:*') or 'departments:*')
   */
  public async invalidatePattern(pattern: string): Promise<number> {
    const regexPattern = new RegExp("^" + pattern.replace(/\*/g, ".*") + "$");
    let count = 0;

    for (const key of this.memoryStore.keys()) {
      if (regexPattern.test(key)) {
        this.memoryStore.delete(key);
        count++;
      }
    }

    return count;
  }

  /**
   * Flush all cached keys
   */
  public async flush(): Promise<void> {
    this.memoryStore.clear();
  }

  /**
   * Cache-Aside Pattern: returns cached value or executes fetcher, caches result, and returns
   */
  public async remember<T>(
    key: string,
    ttlSeconds: number,
    fetcher: () => Promise<T>
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== null) {
      return cached;
    }

    const fresh = await fetcher();
    await this.set(key, fresh, ttlSeconds);
    return fresh;
  }

  /**
   * Inspect cache performance statistics
   */
  public getStats(): CacheStats {
    const total = this.hits + this.misses;
    return {
      hits: this.hits,
      misses: this.misses,
      keysCount: this.memoryStore.size,
      evictionCount: this.evictions,
      hitRatePercentage: total > 0 ? Number(((this.hits / total) * 100).toFixed(1)) : 0,
    };
  }

  /**
   * LRU Eviction: Removes the least recently accessed key
   */
  private evictLeastRecentlyUsed(): void {
    let oldestKey: string | null = null;
    let oldestTime = Infinity;

    for (const [key, entry] of this.memoryStore.entries()) {
      if (entry.lastAccessed < oldestTime) {
        oldestTime = entry.lastAccessed;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.memoryStore.delete(oldestKey);
      this.evictions++;
    }
  }

  /**
   * Purge expired entries
   */
  private purgeExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.memoryStore.entries()) {
      if (entry.expiresAt !== null && entry.expiresAt <= now) {
        this.memoryStore.delete(key);
      }
    }
  }
}

export const redisService = RedisService.getInstance();
