import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  handleCreateRoom,
  handleGetRoom,
  type CreateRoomDeps,
  type GetRoomDeps,
} from '../src/lib/rooms-service';
import { hashPin, verifyPin, hashAdminToken } from '../src/lib/crypto';

function makeCreateRequest(body: unknown, headers?: Record<string, string>): Request {
  return new Request('http://localhost:3000/api/rooms', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': '203.0.113.10',
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

function validRoomPayload() {
  return {
    title: 'CSE 26 CR Election',
    description: 'Spring 2026',
    showCreator: true,
    creatorName: 'Nafis Rahman',
    votingMode: 'single',
    options: [
      { label: 'Farhan Sadik', description: 'Candidate A' },
      { label: 'Tasnim Tabassum', description: 'Candidate B' },
    ],
    allowOther: false,
    duplicateMode: 'strict',
    requireName: true,
    voterListVisibility: 'public',
    requirePin: true,
    pin: '2604',
    allowEdit: false,
    enableTurnstile: true,
    showLiveResults: true,
    allowComments: true,
    showLiveCount: true,
  };
}

function createMockDeps(overrides?: Partial<CreateRoomDeps>) {
  const insertedCalls: Array<{ sql: string; params: unknown[] }> = [];
  let slugCounter = 0;

  const mockPool = {
    connect: async () => ({
      query: async (sql: string, params: unknown[] = []) => {
        insertedCalls.push({ sql, params });
        if (sql.includes('INSERT INTO rooms')) {
          return {
            rows: [
              {
                id: '11111111-1111-4111-8111-111111111111',
                slug: params[0],
                title: params[1],
                voting_mode: params[5],
                status: 'open',
                created_at: new Date('2026-12-26T00:00:00.000Z'),
              },
            ],
          };
        }
        return { rows: [] };
      },
      release: () => undefined,
    }),
  };

  const deps: CreateRoomDeps = {
    getRegistryPool: () => mockPool as unknown as ReturnType<CreateRoomDeps['getRegistryPool']>,
    checkRateLimit: async () => ({
      success: true,
      limit: 10,
      remaining: 9,
      reset: Date.now() + 60_000,
    }),
    getTrustedClientIp: () => '203.0.113.10',
    validateServerEnv: () => undefined,
    generateSlug: () => {
      slugCounter += 1;
      return `room000${slugCounter}`;
    },
    generateRoomSalt: () => 'a'.repeat(32),
    generateAdminToken: () => 'plain-admin-token-secret-value',
    hashAdminToken,
    hashPin,
    ...overrides,
  };

  return { deps, insertedCalls };
}

test('verifyPin rejects malformed hashes and non-hex strings safely', async () => {
  const validHash = await hashPin('2604');
  assert.equal(await verifyPin('2604', validHash), true);
  assert.equal(await verifyPin('9999', validHash), false);
  assert.equal(await verifyPin('2604', 'not-a-valid-hash'), false);
  assert.equal(await verifyPin('2604', `${'g'.repeat(32)}:${'a'.repeat(128)}`), false);
  assert.equal(await verifyPin('2604', `${'a'.repeat(32)}:${'z'.repeat(128)}`), false);
  assert.equal(await verifyPin('2604', `${'a'.repeat(32)}:${'a'.repeat(126)}`), false);
});

test('POST /api/rooms: valid room creation returns adminToken once and stores only hashes', async () => {
  const { deps, insertedCalls } = createMockDeps();
  const res = await handleCreateRoom(makeCreateRequest(validRoomPayload()), deps);
  assert.equal(res.status, 201);

  const body = (await res.json()) as {
    slug: string;
    adminToken: string;
    room: Record<string, unknown>;
  };

  assert.equal(body.slug, 'room0001');
  assert.equal(body.adminToken, 'plain-admin-token-secret-value');
  assert.equal(body.room.requiresPin, true);
  assert.equal('adminTokenHash' in body.room, false);
  assert.equal('pinHash' in body.room, false);

  const roomInsert = insertedCalls.find((c) => c.sql.includes('INSERT INTO rooms'));
  assert.ok(roomInsert);
  const storedPinHash = roomInsert.params[11] as string;
  const storedAdminHash = roomInsert.params[19] as string;
  assert.notEqual(storedPinHash, '2604');
  assert.equal(await verifyPin('2604', storedPinHash), true);
  assert.notEqual(storedAdminHash, 'plain-admin-token-secret-value');
  assert.equal(storedAdminHash, hashAdminToken('plain-admin-token-secret-value'));
});

test('POST /api/rooms: invalid payload and malformed JSON return 400', async () => {
  const { deps } = createMockDeps();

  const badJsonRes = await handleCreateRoom(makeCreateRequest('{invalid-json'), deps);
  assert.equal(badJsonRes.status, 400);

  const invalidPayloadRes = await handleCreateRoom(
    makeCreateRequest({ title: 'ab', votingMode: 'single', options: [{ label: 'Only 1' }] }),
    deps
  );
  assert.equal(invalidPayloadRes.status, 400);
});

test('POST /api/rooms: retries on duplicate slug collision and succeeds', async () => {
  let insertAttempts = 0;
  const mockPool = {
    connect: async () => ({
      query: async (sql: string, params: unknown[] = []) => {
        if (sql.includes('INSERT INTO rooms')) {
          insertAttempts += 1;
          if (insertAttempts === 1) {
            const err = new Error('duplicate key') as Error & { code: string; constraint: string };
            err.code = '23505';
            err.constraint = 'rooms_slug_key';
            throw err;
          }
          return {
            rows: [
              {
                id: '11111111-1111-4111-8111-111111111111',
                slug: params[0],
                title: params[1],
                voting_mode: params[5],
                status: 'open',
                created_at: new Date('2026-12-26T00:00:00.000Z'),
              },
            ],
          };
        }
        return { rows: [] };
      },
      release: () => undefined,
    }),
  };

  const { deps } = createMockDeps({
    getRegistryPool: () => mockPool as unknown as ReturnType<CreateRoomDeps['getRegistryPool']>,
  });

  const res = await handleCreateRoom(makeCreateRequest(validRoomPayload()), deps);
  assert.equal(res.status, 201);
  const body = (await res.json()) as { slug: string };
  assert.equal(body.slug, 'room0002');
  assert.equal(insertAttempts, 2);
});

test('POST /api/rooms: returns 503 when Redis is unavailable (fail-closed)', async () => {
  const { deps } = createMockDeps({
    checkRateLimit: async () => ({
      success: false,
      limit: 10,
      remaining: 0,
      reset: Date.now(),
      degraded: true,
      unavailable: true,
    }),
  });

  const res = await handleCreateRoom(makeCreateRequest(validRoomPayload()), deps);
  assert.equal(res.status, 503);
});

test('POST /api/rooms: returns 429 when rate-limited', async () => {
  const { deps } = createMockDeps({
    checkRateLimit: async () => ({
      success: false,
      limit: 10,
      remaining: 0,
      reset: Date.now() + 60_000,
    }),
  });

  const res = await handleCreateRoom(makeCreateRequest(validRoomPayload()), deps);
  assert.equal(res.status, 429);
});

test('GET /api/rooms/[slug]: returns public fields only and never exposes secrets or voter info', async () => {
  const deps: GetRoomDeps = {
    queryRegistry: (async (sql: string) => {
      if (sql.includes('FROM rooms')) {
        return {
          rows: [
            {
              id: '11111111-1111-4111-8111-111111111111',
              slug: 'cse-26-cr',
              title: 'CSE 26 CR',
              description: 'Election',
              creator_name: 'Nafis',
              show_creator: false,
              voting_mode: 'single',
              max_choices: 1,
              allow_write_in: false,
              protection_mode: 'strict',
              require_name: true,
              voter_list_visibility: 'public',
              has_pin: true,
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
            {
              id: 'opt-1',
              label: 'Farhan',
              description: 'Candidate',
              image_url: null,
              sort_order: 0,
            },
          ],
        };
      }
      return { rows: [{ total_votes: 12 }] };
    }) as unknown as GetRoomDeps['queryRegistry'],
    checkRateLimit: async () => ({
      success: true,
      limit: 60,
      remaining: 59,
      reset: Date.now() + 60_000,
    }),
    getTrustedClientIp: () => '203.0.113.10',
    validateServerEnv: () => undefined,
    getCachedJson: async () => null,
    setCachedJson: async () => undefined,
  };

  const res = await handleGetRoom(
    new Request('http://localhost:3000/api/rooms/cse-26-cr'),
    'cse-26-cr',
    deps
  );
  assert.equal(res.status, 200);
  const body = (await res.json()) as { room: Record<string, unknown> };

  assert.equal(body.room.slug, 'cse-26-cr');
  assert.equal(body.room.creatorName, null);
  assert.equal(body.room.requiresPin, true);
  assert.equal(body.room.voteCount, 12);
  assert.equal('admin_token_hash' in body.room, false);
  assert.equal('pin_hash' in body.room, false);
  assert.equal('room_salt' in body.room, false);
  assert.equal('voters' in body.room, false);
});

test('GET /api/rooms/[slug]: rejects invalid/SQL-injection slugs with 400 and missing rooms with 404', async () => {
  let dbCalled = false;
  const deps: GetRoomDeps = {
    queryRegistry: (async () => {
      dbCalled = true;
      return { rows: [] };
    }) as unknown as GetRoomDeps['queryRegistry'],
    checkRateLimit: async () => ({
      success: true,
      limit: 60,
      remaining: 59,
      reset: Date.now() + 60_000,
    }),
    getTrustedClientIp: () => '203.0.113.10',
    validateServerEnv: () => undefined,
    getCachedJson: async () => null,
    setCachedJson: async () => undefined,
  };

  const sqliRes = await handleGetRoom(
    new Request('http://localhost:3000/api/rooms/invalid'),
    "cse-26-cr' OR '1'='1",
    deps
  );
  assert.equal(sqliRes.status, 400);
  assert.equal(dbCalled, false);

  const missingRes = await handleGetRoom(
    new Request('http://localhost:3000/api/rooms/nonexistent-room'),
    'nonexistent-room',
    deps
  );
  assert.equal(missingRes.status, 404);
  assert.equal(dbCalled, true);
});
