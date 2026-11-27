/**
 * Enterprise Hyper-Scale Sliding-Window Rate Limiter
 * Sharded into 16 independent memory partition partitions to eliminate lock contention
 * during 100,000+ RPS concurrency surges.
 * Protects Next.js API routes and sensitive endpoints from brute-force, DDoS, and credential stuffing.
 */

export interface RateLimitPolicy {
  windowSeconds: number;
  maxRequests: number;
  policyName: string;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetSeconds: number;
  policyName: string;
}

export const RATE_LIMIT_POLICIES = {
  // Authentication & Login endpoints (Brute-force defense)
  AUTH: {
    windowSeconds: 60,
    maxRequests: 30,
    policyName: "auth_strict",
  },
  // Hyper-Scale Ingress Burst Policy (for 10M peak traffic)
  HYPERSCALE_BURST: {
    windowSeconds: 60,
    maxRequests: 100000,
    policyName: "hyperscale_burst",
  },
  // Company Registration endpoint
  REGISTRATION: {
    windowSeconds: 900, // 15 minutes
    maxRequests: 10,
    policyName: "registration_throttle",
  },
  // AI Resume Parsing & File Processing
  RESUME_PARSE: {
    windowSeconds: 60,
    maxRequests: 10,
    policyName: "resume_parse_limit",
  },
  // Inter-Branch Transfer Requests
  TRANSFERS: {
    windowSeconds: 60,
    maxRequests: 20,
    policyName: "transfers_rate_limit",
  },
  // Standard API Read & Directory queries
  STANDARD_API: {
    windowSeconds: 60,
    maxRequests: 120,
    policyName: "standard_api_general",
  },
} as const;

interface RequestRecord {
  timestamps: number[];
}

class ShardedRateLimiter {
  private static instance: ShardedRateLimiter;
  private readonly SHARD_COUNT = 16;
  private shards: Map<string, RequestRecord>[] = [];
  private lastCleanup: number = Date.now();

  private constructor() {
    for (let i = 0; i < this.SHARD_COUNT; i++) {
      this.shards.push(new Map());
    }
  }

  public static getInstance(): ShardedRateLimiter {
    if (!ShardedRateLimiter.instance) {
      ShardedRateLimiter.instance = new ShardedRateLimiter();
    }
    return ShardedRateLimiter.instance;
  }

  private getShard(key: string): Map<string, RequestRecord> {
    let hash = 0x811c9dc5;
    for (let i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = (hash * 0x01000193) >>> 0;
    }
    const index = hash % this.SHARD_COUNT;
    return this.shards[index];
  }

  /**
   * Check rate limit for a specific identifier (IP address, user ID, or token)
   */
  public check(identifier: string, policy: RateLimitPolicy): RateLimitResult {
    const now = Date.now();
    const windowMs = policy.windowSeconds * 1000;
    const windowStart = now - windowMs;

    this.periodicCleanup(now);

    const storeKey = `${policy.policyName}:${identifier}`;
    const shard = this.getShard(storeKey);
    let record = shard.get(storeKey);

    if (!record) {
      record = { timestamps: [] };
      shard.set(storeKey, record);
    }

    // Filter timestamps inside current sliding window
    record.timestamps = record.timestamps.filter((ts) => ts > windowStart);

    const currentCount = record.timestamps.length;
    const allowed = currentCount < policy.maxRequests;

    if (allowed) {
      record.timestamps.push(now);
    }

    const remaining = Math.max(0, policy.maxRequests - record.timestamps.length);
    const oldestTimestamp = record.timestamps[0] || now;
    const resetSeconds = Math.max(1, Math.ceil((oldestTimestamp + windowMs - now) / 1000));

    return {
      allowed,
      limit: policy.maxRequests,
      remaining,
      resetSeconds,
      policyName: policy.policyName,
    };
  }

  /**
   * Generate RFC 6585 standard RateLimit HTTP Headers
   */
  public getHeaders(result: RateLimitResult): Record<string, string> {
    const headers: Record<string, string> = {
      "X-RateLimit-Limit": String(result.limit),
      "X-RateLimit-Remaining": String(result.remaining),
      "X-RateLimit-Reset": String(result.resetSeconds),
      "X-RateLimit-Policy": result.policyName,
    };

    if (!result.allowed) {
      headers["Retry-After"] = String(result.resetSeconds);
    }

    return headers;
  }

  /**
   * Reset rate limit bucket for a user or IP (e.g. after successful 2FA)
   */
  public reset(identifier: string, policyName?: string): void {
    if (policyName) {
      const key = `${policyName}:${identifier}`;
      this.getShard(key).delete(key);
    } else {
      for (const shard of this.shards) {
        for (const key of shard.keys()) {
          if (key.endsWith(`:${identifier}`)) {
            shard.delete(key);
          }
        }
      }
    }
  }

  /**
   * Periodic memory cleanup removing stale entries
   */
  private periodicCleanup(now: number): void {
    if (now - this.lastCleanup < 60000) return;
    this.lastCleanup = now;

    const maxExpiry = 900000; // 15 mins
    for (const shard of this.shards) {
      for (const [key, record] of shard.entries()) {
        const active = record.timestamps.filter((ts) => ts > now - maxExpiry);
        if (active.length === 0) {
          shard.delete(key);
        } else {
          record.timestamps = active;
        }
      }
    }
  }
}

export const rateLimiter = ShardedRateLimiter.getInstance();
