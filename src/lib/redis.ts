import 'server-only';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { getRedisConfig } from '@/lib/env';

let redisClient: Redis | null = null;

export function getRedisClient(): Redis | null {
  if (redisClient) return redisClient;

  const config = getRedisConfig();
  if (!config) {
    return null;
  }

  redisClient = new Redis({ url: config.url, token: config.token });
  return redisClient;
}

/**
 * Cache key builders for public, non-secret room data only.
 * NEVER store admin_token_hash, pin_hash, room_salt, voter identities, or ballots in Redis.
 *
 * Invalidation rules:
 * - `roomMeta(slug)` (TTL 60s): Future admin mutations (PATCH /api/admin/[slug]) MUST delete this key.
 * - `roomLiveCount(slug)` (TTL 5s): Phase 3 (POST /api/vote) MUST delete or update this key on vote.
 */
export const cacheKeys = {
  roomMeta: (slug: string) => `vb:room:${slug}:meta`,
  roomLiveCount: (slug: string) => `vb:room:${slug}:count`,
  roomResults: (slug: string) => `vb:room:${slug}:results`,
  roomVoterList: (slug: string) => `vb:room:${slug}:voters`,
} as const;

export async function getCachedJson<T>(key: string): Promise<T | null> {
  const redis = getRedisClient();
  if (!redis) return null;

  try {
    const value = await redis.get<T>(key);
    return value ?? null;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Redis error';
    console.error('[VoteBox] Redis cache read failed:', message);
    return null;
  }
}

export async function setCachedJson(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Redis error';
    console.error('[VoteBox] Redis cache write failed:', message);
  }
}

export async function deleteCacheKeys(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await redis.del(...keys);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Redis error';
    console.error('[VoteBox] Redis cache invalidation failed:', message);
  }
}

type WindowDuration = Parameters<typeof Ratelimit.slidingWindow>[1];

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  degraded?: boolean;
  unavailable?: boolean;
}

/**
 * Reusable sliding-window rate limiter backed by Upstash Redis.
 * - Sensitive voting and admin write operations must pass `failClosed: true` so
 *   unavailable rate limiting returns `unavailable: true` (HTTP 503).
 * - Read-only endpoints may omit `failClosed` to use degraded mode.
 */
export async function checkRateLimit(
  identifier: string,
  options?: {
    prefix?: string;
    requests?: number;
    window?: WindowDuration;
    failClosed?: boolean;
  }
): Promise<RateLimitResult> {
  const redis = getRedisClient();
  const requests = options?.requests ?? 10;
  const window = options?.window ?? '1 m';
  const prefix = options?.prefix ?? 'vb:ratelimit';
  const failClosed = options?.failClosed ?? false;

  if (!redis) {
    if (failClosed) {
      return {
        success: false,
        limit: requests,
        remaining: 0,
        reset: Date.now(),
        degraded: true,
        unavailable: true,
      };
    }
    return {
      success: true,
      limit: requests,
      remaining: requests,
      reset: Date.now(),
      degraded: true,
    };
  }

  try {
    const ratelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(requests, window),
      prefix,
    });
    const res = await ratelimit.limit(identifier);
    return {
      success: res.success,
      limit: res.limit,
      remaining: res.remaining,
      reset: res.reset,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown Redis error';
    if (failClosed) {
      console.error('[VoteBox] Redis rate-limit check failed, failing closed:', message);
      return {
        success: false,
        limit: requests,
        remaining: 0,
        reset: Date.now(),
        degraded: true,
        unavailable: true,
      };
    }
    console.error('[VoteBox] Redis rate-limit check failed, failing open:', message);
    return {
      success: true,
      limit: requests,
      remaining: requests,
      reset: Date.now(),
      degraded: true,
    };
  }
}
