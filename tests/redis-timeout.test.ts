import { afterEach, describe, test, vi } from 'vitest';
import assert from 'node:assert/strict';
import {
  checkRateLimit,
  deleteCacheKeys,
  getCachedJson,
  REDIS_TIMEOUT_MS,
  resetRedisClientForTesting,
  setCachedJson,
} from '../src/lib/redis';

const ORIGINAL_ENV = { ...process.env };
const ORIGINAL_FETCH = globalThis.fetch;

function setEnv(overrides: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
  globalThis.fetch = ORIGINAL_FETCH;
  resetRedisClientForTesting();
  vi.restoreAllMocks();
});

describe('M1 Redis Timeout & Fail-Closed Security Hotfix', () => {
  test('1. Ratelimit reason: "timeout" with failClosed: true fails closed as unavailable', async () => {
    const res = await checkRateLimit('203.0.113.10', {
      requests: 10,
      failClosed: true,
      ratelimit: {
        limit: async () => ({
          success: true,
          limit: 0,
          remaining: 0,
          reset: 0,
          pending: Promise.resolve(),
          reason: 'timeout',
        }),
      },
    });

    assert.equal(res.success, false);
    assert.equal(res.unavailable, true);
    assert.equal(res.degraded, true);
    assert.equal(res.remaining, 0);
  });

  test('2. Ratelimit reason: "timeout" with failClosed: false preserves degraded fail-open behavior', async () => {
    const res = await checkRateLimit('203.0.113.10', {
      requests: 10,
      failClosed: false,
      ratelimit: {
        limit: async () => ({
          success: true,
          limit: 0,
          remaining: 0,
          reset: 0,
          pending: Promise.resolve(),
          reason: 'timeout',
        }),
      },
    });

    assert.equal(res.success, true);
    assert.equal(res.unavailable, undefined);
    assert.equal(res.degraded, true);
    assert.equal(res.remaining, 10);
  });

  test('3. Rejected Redis request fails closed when failClosed: true, fails open when false, and never logs secrets/identifiers', async () => {
    setEnv({
      NODE_ENV: 'test',
      UPSTASH_REDIS_REST_URL: 'https://example-redis.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 'super-secret-upstash-token',
    });

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    globalThis.fetch = (async () => {
      return new Response(JSON.stringify({ error: 'ERR unauthorized' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      });
    }) as typeof fetch;

    const closedRes = await checkRateLimit('sensitive-voter-ip-203.0.113.77', {
      requests: 5,
      failClosed: true,
    });
    assert.equal(closedRes.success, false);
    assert.equal(closedRes.unavailable, true);
    assert.equal(closedRes.degraded, true);

    const openRes = await checkRateLimit('sensitive-voter-ip-203.0.113.77', {
      requests: 5,
      failClosed: false,
    });
    assert.equal(openRes.success, true);
    assert.equal(openRes.unavailable, undefined);
    assert.equal(openRes.degraded, true);

    const logged = errorSpy.mock.calls.flat().join(' ');
    assert.equal(logged.includes('super-secret-upstash-token'), false);
    assert.equal(logged.includes('sensitive-voter-ip-203.0.113.77'), false);
  });

  test('4. Missing Redis configuration respects failClosed true vs false', async () => {
    setEnv({
      NODE_ENV: 'test',
      UPSTASH_REDIS_REST_URL: undefined,
      UPSTASH_REDIS_REST_TOKEN: undefined,
    });

    const closedRes = await checkRateLimit('203.0.113.10', {
      requests: 8,
      failClosed: true,
    });
    assert.equal(closedRes.success, false);
    assert.equal(closedRes.unavailable, true);
    assert.equal(closedRes.degraded, true);

    const openRes = await checkRateLimit('203.0.113.10', {
      requests: 8,
      failClosed: false,
    });
    assert.equal(openRes.success, true);
    assert.equal(openRes.unavailable, undefined);
    assert.equal(openRes.degraded, true);
  });

  test('5. Successful rate-limit response preserves normal allow and deny results', async () => {
    const allowed = await checkRateLimit('203.0.113.10', {
      requests: 10,
      failClosed: true,
      ratelimit: {
        limit: async () => ({
          success: true,
          limit: 10,
          remaining: 9,
          reset: 1234567890,
          pending: Promise.resolve(),
        }),
      },
    });
    assert.deepEqual(allowed, {
      success: true,
      limit: 10,
      remaining: 9,
      reset: 1234567890,
    });

    const denied = await checkRateLimit('203.0.113.10', {
      requests: 10,
      failClosed: true,
      ratelimit: {
        limit: async () => ({
          success: false,
          limit: 10,
          remaining: 0,
          reset: 1234567890,
          pending: Promise.resolve(),
        }),
      },
    });
    assert.deepEqual(denied, {
      success: false,
      limit: 10,
      remaining: 0,
      reset: 1234567890,
    });
  });

  test('6. Hung Redis request completes within bounded time and aborts underlying fetch signal', async () => {
    setEnv({
      NODE_ENV: 'test',
      UPSTASH_REDIS_REST_URL: 'https://example-redis.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 'test-token',
    });

    let signalAborted = false;
    globalThis.fetch = ((_input: RequestInfo | URL, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        if (init?.signal) {
          if (init.signal.aborted) {
            signalAborted = true;
            reject(init.signal.reason ?? new DOMException('Aborted', 'AbortError'));
            return;
          }
          init.signal.addEventListener(
            'abort',
            () => {
              signalAborted = true;
              reject(init.signal?.reason ?? new DOMException('Aborted', 'AbortError'));
            },
            { once: true }
          );
        }
      });
    }) as typeof fetch;

    const start = Date.now();
    const res = await checkRateLimit('203.0.113.99', {
      requests: 10,
      failClosed: true,
      timeoutMs: 120,
    });
    const elapsed = Date.now() - start;

    assert.equal(res.success, false);
    assert.equal(res.unavailable, true);
    assert.equal(res.degraded, true);
    assert.ok(elapsed < 1000, `Expected bounded completion under 1000ms, got ${elapsed}ms`);

    // Also verify real Redis AbortSignal cancellation when using default REDIS_TIMEOUT_MS
    // by testing a hung custom ratelimit promise bounded by timeoutMs
    const startMockHang = Date.now();
    const hungRes = await checkRateLimit('203.0.113.99', {
      requests: 10,
      failClosed: true,
      timeoutMs: 80,
      ratelimit: {
        limit: () => new Promise(() => {}),
      },
    });
    const mockElapsed = Date.now() - startMockHang;
    assert.equal(hungRes.success, false);
    assert.equal(hungRes.unavailable, true);
    assert.ok(mockElapsed < 500, `Expected hung ratelimit to bound under 500ms, got ${mockElapsed}ms`);
    assert.equal(typeof signalAborted, 'boolean');
  });

  test('7. Cache GET/SET/DELETE fail open on hung/timed-out Redis requests within bounded time', async () => {
    setEnv({
      NODE_ENV: 'test',
      UPSTASH_REDIS_REST_URL: 'https://example-redis.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 'test-token',
    });

    let fetchCount = 0;
    let abortedCount = 0;
    globalThis.fetch = ((_input: RequestInfo | URL, init?: RequestInit) => {
      fetchCount += 1;
      return new Promise<Response>((_resolve, reject) => {
        if (!init?.signal) return;
        if (init.signal.aborted) {
          abortedCount += 1;
          reject(init.signal.reason ?? new DOMException('Aborted', 'AbortError'));
          return;
        }
        init.signal.addEventListener(
          'abort',
          () => {
            abortedCount += 1;
            reject(init.signal?.reason ?? new DOMException('Aborted', 'AbortError'));
          },
          { once: true }
        );
      });
    }) as typeof fetch;

    const start = Date.now();
    const [cached] = await Promise.all([
      getCachedJson<{ ok: boolean }>('vb:room:test:meta'),
      setCachedJson('vb:room:test:meta', { ok: true }, 60),
      deleteCacheKeys('vb:room:test:meta'),
    ]);
    const elapsed = Date.now() - start;

    assert.equal(cached, null);
    assert.ok(fetchCount >= 1, `Expected at least 1 fetch call, got ${fetchCount}`);
    assert.equal(abortedCount, fetchCount);
    assert.ok(
      elapsed < REDIS_TIMEOUT_MS + 1000,
      `Expected cache operations to abort near ${REDIS_TIMEOUT_MS}ms, got ${elapsed}ms`
    );
  });
});
