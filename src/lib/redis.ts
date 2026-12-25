import 'server-only';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

let redisClient: Redis | null = null;
let warnedMissingRedis = false;

export function getRedisClient(): Redis | null {
  if (redisClient) return redisClient;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    if (!warnedMissingRedis) {
      warnedMissingRedis = true;
      console.warn(
        '[VoteBox] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set; Redis caching and rate limiting are running in degraded fallback mode.'
      );
    }
    return null;
  }

  redisClient = new Redis({ url, token });
  return redisClient;
}

export const cacheKeys = {
  roomMeta: (slug: string) => `vb:room:${slug}:meta`,
  roomLiveCount: (slug: string) => `vb:room:${slug}:count`,
  roomResults: (slug: string) => `vb:room:${slug}:results`,
  roomVoterList: (slug: string) => `vb:room:${slug}:voters`,
} as const;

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
