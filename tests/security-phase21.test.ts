import { afterEach, describe, test } from 'vitest';
import assert from 'node:assert/strict';
import { getTrustedClientIp } from '../src/lib/request-ip';
import {
  generateAdminToken,
  hashAdminToken,
  verifyAdminToken,
} from '../src/lib/crypto';
import {
  createAnonymousCommentDocument,
  createBallotDocument,
} from '../src/lib/db-ballot';
import { getRegistrySslConfig } from '../src/lib/db-registry';
import { validateServerEnv } from '../src/lib/env';
import {
  adminActionSchema,
  isApprovedMediaImageUrl,
  roomOptionInputSchema,
} from '../src/lib/validation';
import {
  handleCreateRoom,
  handleGetRoom,
  type CreateRoomDeps,
  type GetRoomDeps,
} from '../src/lib/rooms-service';

const ORIGINAL_ENV = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

function setEnv(overrides: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

describe('Trusted Client IP Extraction', () => {
  test('ignores spoofed X-Forwarded-For on Vercel and reads x-vercel-forwarded-for', () => {
    setEnv({ NODE_ENV: 'production', TRUSTED_PROXY_PLATFORM: 'vercel' });
    const req = new Request('https://votebox.example/api/rooms', {
      headers: {
        'x-forwarded-for': '198.51.100.99, 198.51.100.100',
        'x-vercel-forwarded-for': '203.0.113.45',
      },
    });
    assert.equal(getTrustedClientIp(req), '203.0.113.45');
  });

  test('supports Cloudflare in front of Vercel via cf-connecting-ip', () => {
    setEnv({ NODE_ENV: 'production', TRUSTED_PROXY_PLATFORM: 'cloudflare-vercel' });
    const req = new Request('https://votebox.example/api/rooms', {
      headers: {
        'cf-connecting-ip': '2001:db8::10',
        'x-vercel-forwarded-for': '172.70.1.1',
        'x-forwarded-for': '198.51.100.1',
      },
    });
    assert.equal(getTrustedClientIp(req), '2001:db8::10');
  });

  test('fails closed (returns null) in production when trusted headers are missing or invalid', () => {
    setEnv({ NODE_ENV: 'production', TRUSTED_PROXY_PLATFORM: 'vercel' });
    const missingReq = new Request('https://votebox.example/api/rooms', {
      headers: { 'x-forwarded-for': '198.51.100.99' },
    });
    assert.equal(getTrustedClientIp(missingReq), null);

    const invalidReq = new Request('https://votebox.example/api/rooms', {
      headers: { 'x-vercel-forwarded-for': 'not-an-ip' },
    });
    assert.equal(getTrustedClientIp(invalidReq), null);
  });

  test('custom hop mode extracts rightmost untrusted hop and validates IP', () => {
    setEnv({
      NODE_ENV: 'production',
      TRUSTED_PROXY_PLATFORM: 'custom',
      TRUSTED_PROXY_HOPS: '2',
    });
    const req = new Request('https://votebox.example/api/rooms', {
      headers: {
        'x-forwarded-for': '198.51.100.1, 203.0.113.7, 10.0.0.2',
      },
    });
    assert.equal(getTrustedClientIp(req), '203.0.113.7');
  });
});

describe('Admin Token Hash Validation', () => {
  test('strictly validates 64-char hex storedHash and rejects malformed hashes', () => {
    const token = generateAdminToken();
    const validHash = hashAdminToken(token);

    assert.equal(verifyAdminToken(token, validHash), true);
    assert.equal(verifyAdminToken('wrong-token', validHash), false);
    assert.equal(verifyAdminToken(token, `${validHash}zzzz`), false);
    assert.equal(verifyAdminToken(token, validHash.slice(0, 62)), false);
    assert.equal(verifyAdminToken(token, 'g'.repeat(64)), false);
  });
});

describe('MongoDB UUIDv4 Identifiers & Privacy Invariants', () => {
  test('ballot and comment documents use UUID v4 _id and 5-minute bucketedAt', () => {
    const uuidRegex =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const now = new Date('2026-12-26T05:13:48.123Z');

    const ballot = createBallotDocument(
      {
        roomSlug: 'cse-26-cr',
        choices: ['opt-1'],
        receiptHash: 'abc123',
      },
      now
    );
    assert.match(ballot._id, uuidRegex);
    assert.equal(ballot.bucketedAt.toISOString(), '2026-12-26T05:10:00.000Z');

    const comment = createAnonymousCommentDocument(
      {
        roomSlug: 'cse-26-cr',
        commentText: 'Good luck!',
        isApproved: true,
      },
      now
    );
    assert.match(comment._id, uuidRegex);
    assert.equal(comment.bucketedAt.toISOString(), '2026-12-26T05:10:00.000Z');
  });

  test('adminActionSchema moderate_comment requires UUID and rejects 24-hex ObjectId', () => {
    const valid = adminActionSchema.safeParse({
      action: 'moderate_comment',
      commentId: '11111111-1111-4111-8111-111111111111',
      approved: true,
    });
    assert.equal(valid.success, true);

    const legacyObjectId = adminActionSchema.safeParse({
      action: 'moderate_comment',
      commentId: '507f1f77bcf86cd799439011',
      approved: true,
    });
    assert.equal(legacyObjectId.success, false);
  });
});

describe('PostgreSQL TLS Configuration', () => {
  test('enforces rejectUnauthorized: true for remote URLs and supports custom CA', () => {
    assert.equal(
      getRegistrySslConfig('postgresql://user:pass@localhost:5432/votebox'),
      undefined
    );
    assert.equal(
      getRegistrySslConfig('postgresql://user:pass@db.neon.tech/votebox?sslmode=disable'),
      undefined
    );

    const remoteSsl = getRegistrySslConfig(
      'postgresql://user:pass@ep-example.neon.tech/votebox?sslmode=require'
    );
    assert.deepEqual(remoteSsl, { rejectUnauthorized: true });

    const withCa = getRegistrySslConfig(
      'postgresql://user:pass@ep-example.neon.tech/votebox',
      '---CA---'
    );
    assert.deepEqual(withCa, { rejectUnauthorized: true, ca: '---CA---' });
  });
});

describe('Media imageUrl Validation', () => {
  test('allows empty string, scoped Cloudinary HTTPS, and configured CDN hosts; rejects unsafe URLs', () => {
    setEnv({
      CLOUDINARY_CLOUD_NAME: 'votebox-prod',
      MEDIA_ALLOWED_HOSTS: 'cdn.votebox.app',
    });

    assert.equal(
      roomOptionInputSchema.safeParse({ label: 'A', imageUrl: '' }).success,
      true
    );
    assert.equal(
      isApprovedMediaImageUrl('https://res.cloudinary.com/votebox-prod/image/upload/v1/a.webp'),
      true
    );
    assert.equal(
      isApprovedMediaImageUrl('https://cdn.votebox.app/options/a.webp'),
      true
    );

    // Rejects wrong Cloudinary cloud, arbitrary hosts, http, javascript, data, credentials, ports
    assert.equal(
      isApprovedMediaImageUrl('https://res.cloudinary.com/other-cloud/image/upload/a.webp'),
      false
    );
    assert.equal(isApprovedMediaImageUrl('https://evil.com/pixel.png'), false);
    assert.equal(
      isApprovedMediaImageUrl('http://res.cloudinary.com/votebox-prod/image/upload/a.webp'),
      false
    );
    assert.equal(isApprovedMediaImageUrl('javascript:alert(1)'), false);
    assert.equal(isApprovedMediaImageUrl('data:image/png;base64,AAAA'), false);
    assert.equal(
      isApprovedMediaImageUrl('https://user:pass@cdn.votebox.app/a.webp'),
      false
    );
    assert.equal(
      isApprovedMediaImageUrl('https://cdn.votebox.app:8443/a.webp'),
      false
    );
  });
});

describe('Production Environment Validation', () => {
  test('fails lazily in production when required vars are missing without leaking secrets', () => {
    setEnv({
      NODE_ENV: 'production',
      HASH_PEPPER: 'super-secret-too-short',
      REGISTRY_DATABASE_URL: undefined,
      BALLOT_DATABASE_URI: 'mongodb+srv://secret-user:secret-pass@cluster.mongodb.net',
      UPSTASH_REDIS_REST_URL: 'https://example.upstash.io',
      UPSTASH_REDIS_REST_TOKEN: 'secret-redis-token',
      TURNSTILE_SECRET_KEY: 'secret-turnstile',
    });

    assert.throws(
      () => validateServerEnv(),
      (err: unknown) => {
        assert.ok(err instanceof Error);
        assert.match(err.message, /HASH_PEPPER/);
        assert.match(err.message, /REGISTRY_DATABASE_URL/);
        assert.doesNotMatch(err.message, /super-secret-too-short/);
        assert.doesNotMatch(err.message, /secret-redis-token/);
        return true;
      }
    );

    setEnv({
      HASH_PEPPER: 'a'.repeat(32),
      REGISTRY_DATABASE_URL: 'postgresql://user:pass@neon.tech/db',
    });
    assert.doesNotThrow(() => validateServerEnv());
  });
});

describe('Rooms Service Resilience, Rate Limiting & Caching', () => {
  test('POST /api/rooms fails closed (403) when trusted client IP is unavailable', async () => {
    const deps: CreateRoomDeps = {
      getRegistryPool: () => {
        throw new Error('should not connect');
      },
      checkRateLimit: async () => {
        throw new Error('should not rate limit');
      },
      getTrustedClientIp: () => null,
      validateServerEnv: () => undefined,
      generateSlug: () => 'abcdefgh',
      generateRoomSalt: () => 'a'.repeat(32),
      generateAdminToken: () => 'secret-token',
      hashAdminToken,
      hashPin: async () => 'hash',
    };

    const res = await handleCreateRoom(
      new Request('http://localhost:3000/api/rooms', {
        method: 'POST',
        body: '{}',
      }),
      deps
    );
    assert.equal(res.status, 403);
  });

  test('POST /api/rooms returns 500 JSON cleanly when pool.connect() rejects', async () => {
    const deps: CreateRoomDeps = {
      getRegistryPool: () =>
        ({
          connect: async () => {
            throw new Error('DB connection timeout');
          },
        }) as unknown as ReturnType<CreateRoomDeps['getRegistryPool']>,
      checkRateLimit: async () => ({
        success: true,
        limit: 10,
        remaining: 9,
        reset: Date.now() + 60_000,
      }),
      getTrustedClientIp: () => '203.0.113.10',
      validateServerEnv: () => undefined,
      generateSlug: () => 'abcdefgh',
      generateRoomSalt: () => 'a'.repeat(32),
      generateAdminToken: () => 'secret-token',
      hashAdminToken,
      hashPin: async () => 'hash',
    };

    const res = await handleCreateRoom(
      new Request('http://localhost:3000/api/rooms', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title: 'Valid Title',
          votingMode: 'single',
          options: [{ label: 'Opt 1' }, { label: 'Opt 2' }],
        }),
      }),
      deps
    );
    assert.equal(res.status, 500);
    const body = (await res.json()) as { error: string };
    assert.equal(body.error, 'Failed to create voting room.');
  });

  test('GET /api/rooms/[slug] enforces 429 rate limit and caches public metadata/counts', async () => {
    let dbQueries = 0;
    const cacheStore = new Map<string, unknown>();

    const baseDeps: GetRoomDeps = {
      queryRegistry: (async (sql: string) => {
        dbQueries += 1;
        if (sql.includes('FROM rooms')) {
          return {
            rows: [
              {
                id: '11111111-1111-4111-8111-111111111111',
                slug: 'cse-26-cr',
                title: 'CSE 26 CR',
                description: '',
                creator_name: null,
                show_creator: false,
                voting_mode: 'single',
                max_choices: 1,
                allow_write_in: false,
                protection_mode: 'strict',
                require_name: true,
                voter_list_visibility: 'public',
                has_pin: false,
                allow_edit_vote: false,
                show_live_results: true,
                allow_comments: true,
                show_live_counter: true,
                enable_turnstile: true,
                status: 'open',
                starts_at: null,
                ends_at: null,
              },
            ],
          };
        }
        if (sql.includes('FROM room_options')) {
          return {
            rows: [
              { id: 'opt-1', label: 'A', description: '', image_url: null, sort_order: 0 },
            ],
          };
        }
        return { rows: [{ total_votes: 5 }] };
      }) as unknown as GetRoomDeps['queryRegistry'],
      checkRateLimit: async () => ({
        success: true,
        limit: 60,
        remaining: 59,
        reset: Date.now() + 60_000,
      }),
      getTrustedClientIp: () => '203.0.113.10',
      validateServerEnv: () => undefined,
      getCachedJson: async <T>(key: string) => (cacheStore.get(key) as T) ?? null,
      setCachedJson: async (key: string, value: unknown) => {
        cacheStore.set(key, value);
      },
    };

    // Cache miss -> 3 DB queries (rooms, room_options, count)
    const first = await handleGetRoom(
      new Request('http://localhost:3000/api/rooms/cse-26-cr'),
      'cse-26-cr',
      baseDeps
    );
    assert.equal(first.status, 200);
    assert.equal(dbQueries, 3);

    // Cache hit -> 0 additional DB queries
    const second = await handleGetRoom(
      new Request('http://localhost:3000/api/rooms/cse-26-cr'),
      'cse-26-cr',
      baseDeps
    );
    assert.equal(second.status, 200);
    assert.equal(dbQueries, 3);

    // Rate limited -> 429
    const limited = await handleGetRoom(
      new Request('http://localhost:3000/api/rooms/cse-26-cr'),
      'cse-26-cr',
      {
        ...baseDeps,
        checkRateLimit: async () => ({
          success: false,
          limit: 60,
          remaining: 0,
          reset: Date.now() + 60_000,
        }),
      }
    );
    assert.equal(limited.status, 429);
  });
});
