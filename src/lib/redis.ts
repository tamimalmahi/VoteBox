import 'server-only';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { getRedisConfig } from '@/lib/env';

export const REDIS_TIMEOUT_MS = 1500;

let redisClient: Redis | null = null;

export function resetRedisClientForTesting(): void {
  redisClient = null;
}

function getSafeErrorName(err: unknown): string {
  return err instanceof Error && err.name ? err.name : 'UnknownRedisError';
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  const timeoutPromise = new Promise<never>((_, reject) => {
    timerId = setTimeout(() => {
      reject(new DOMException(`Redis operation timed out after ${timeoutMs}ms`, 'TimeoutError'));
    }, timeoutMs);
  });

  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
  }
}

export function getRedisClient(): Redis | null {
  if (redisClient) return redisClient;

  const config = getRedisConfig();
  if (!config) {
    return null;
  }

  redisClient = new Redis({
    url: config.url,
    token: config.token,
    retry: { retries: 1, backoff: () => 100 },
    signal: () => AbortSignal.timeout(REDIS_TIMEOUT_MS),
  });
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
    const value = await withTimeout(redis.get<T>(key), REDIS_TIMEOUT_MS + 100);
    return value ?? null;
  } catch (err) {
    console.error('[VoteBox] Redis cache read failed:', getSafeErrorName(err));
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
    await withTimeout(redis.set(key, value, { ex: ttlSeconds }), REDIS_TIMEOUT_MS + 100);
  } catch (err) {
    console.error('[VoteBox] Redis cache write failed:', getSafeErrorName(err));
  }
}

export async function deleteCacheKeys(...keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const redis = getRedisClient();
  if (!redis) return;

  try {
    await withTimeout(redis.del(...keys), REDIS_TIMEOUT_MS + 100);
  } catch (err) {
    console.error('[VoteBox] Redis cache invalidation failed:', getSafeErrorName(err));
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
    timeoutMs?: number;
    ratelimit?: Pick<Ratelimit, 'limit'>;
  }
): Promise<RateLimitResult> {
  const redis = options?.ratelimit ? null : getRedisClient();
  const requests = options?.requests ?? 10;
  const window = options?.window ?? '1 m';
  const prefix = options?.prefix ?? 'vb:ratelimit';
  const failClosed = options?.failClosed ?? false;
  const timeoutMs = options?.timeoutMs ?? REDIS_TIMEOUT_MS;

  if (!redis && !options?.ratelimit) {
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
    const ratelimit =
      options?.ratelimit ??
      new Ratelimit({
        redis: redis as Redis,
        limiter: Ratelimit.slidingWindow(requests, window),
        prefix,
        timeout: timeoutMs,
      });
    const res = await withTimeout(ratelimit.limit(identifier), timeoutMs + 50);

    if (res.reason === 'timeout') {
      if (failClosed) {
        console.error('[VoteBox] Redis rate-limit check timed out, failing closed.');
        return {
          success: false,
          limit: requests,
          remaining: 0,
          reset: Date.now(),
          degraded: true,
          unavailable: true,
        };
      }
      console.error('[VoteBox] Redis rate-limit check timed out, failing open.');
      return {
        success: true,
        limit: requests,
        remaining: requests,
        reset: Date.now(),
        degraded: true,
      };
    }

    return {
      success: res.success,
      limit: res.limit,
      remaining: res.remaining,
      reset: res.reset,
    };
  } catch (err) {
    const errorName = getSafeErrorName(err);
    if (failClosed) {
      console.error('[VoteBox] Redis rate-limit check failed, failing closed:', errorName);
      return {
        success: false,
        limit: requests,
        remaining: 0,
        reset: Date.now(),
        degraded: true,
        unavailable: true,
      };
    }
    console.error('[VoteBox] Redis rate-limit check failed, failing open:', errorName);
    return {
      success: true,
      limit: requests,
      remaining: requests,
      reset: Date.now(),
      degraded: true,
    };
  }
}
