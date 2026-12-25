import 'server-only';
import { NextResponse } from 'next/server';
import type { PoolClient } from 'pg';
import { createRoomSchema } from '@/lib/validation';
import {
  generateAdminToken,
  generateRoomSalt,
  generateSlug,
  hashAdminToken,
  hashPin,
} from '@/lib/crypto';
import { validateServerEnv } from '@/lib/env';
import { getRegistryPool, queryRegistry } from '@/lib/db-registry';
import {
  cacheKeys,
  checkRateLimit,
  getCachedJson,
  setCachedJson,
} from '@/lib/redis';
import { getTrustedClientIp } from '@/lib/request-ip';

const MAX_SLUG_RETRIES = 5;
const SLUG_REGEX = /^[a-z0-9-]{2,64}$/;
const ROOM_META_CACHE_TTL_SECONDS = 60;
const ROOM_LIVE_COUNT_CACHE_TTL_SECONDS = 5;

export interface CreateRoomDeps {
  getRegistryPool: typeof getRegistryPool;
  checkRateLimit: typeof checkRateLimit;
  getTrustedClientIp: typeof getTrustedClientIp;
  validateServerEnv: typeof validateServerEnv;
  generateSlug: typeof generateSlug;
  generateRoomSalt: typeof generateRoomSalt;
  generateAdminToken: typeof generateAdminToken;
  hashAdminToken: typeof hashAdminToken;
  hashPin: typeof hashPin;
}

const defaultCreateDeps: CreateRoomDeps = {
  getRegistryPool,
  checkRateLimit,
  getTrustedClientIp,
  validateServerEnv,
  generateSlug,
  generateRoomSalt,
  generateAdminToken,
  hashAdminToken,
  hashPin,
};

export interface GetRoomDeps {
  queryRegistry: typeof queryRegistry;
  checkRateLimit: typeof checkRateLimit;
  getTrustedClientIp: typeof getTrustedClientIp;
  validateServerEnv: typeof validateServerEnv;
  getCachedJson: typeof getCachedJson;
  setCachedJson: typeof setCachedJson;
}

const defaultGetDeps: GetRoomDeps = {
  queryRegistry,
  checkRateLimit,
  getTrustedClientIp,
  validateServerEnv,
  getCachedJson,
  setCachedJson,
};

interface PublicRoomRow {
  id: string;
  slug: string;
  title: string;
  description: string;
  creator_name: string | null;
  show_creator: boolean;
  voting_mode: 'single' | 'multiple' | 'ranked';
  max_choices: number;
  allow_write_in: boolean;
  protection_mode: 'strict' | 'soft';
  require_name: boolean;
  voter_list_visibility: 'public' | 'voters_only' | 'hidden';
  has_pin: boolean;
  allow_edit_vote: boolean;
  show_live_results: boolean;
  allow_comments: boolean;
  show_live_counter: boolean;
  enable_turnstile: boolean;
  status: 'open' | 'paused' | 'closed';
  starts_at: Date | null;
  ends_at: Date | null;
}

interface RoomOptionRow {
  id: string;
  label: string;
  description: string;
  image_url: string | null;
  sort_order: number;
}

interface CountRow {
  total_votes: number;
}

interface CachedRoomMeta {
  roomId: string;
  slug: string;
  title: string;
  description: string;
  showCreator: boolean;
  creatorName: string | null;
  votingMode: 'single' | 'multiple' | 'ranked';
  maxChoices: number;
  allowOther: boolean;
  duplicateMode: 'strict' | 'soft';
  requireName: boolean;
  voterListVisibility: 'public' | 'voters_only' | 'hidden';
  requiresPin: boolean;
  allowEdit: boolean;
  showLiveResults: boolean;
  allowComments: boolean;
  showLiveCount: boolean;
  enableTurnstile: boolean;
  status: 'open' | 'paused' | 'closed';
  startsAt: Date | string | null;
  endsAt: Date | string | null;
  options: Array<{
    id: string;
    label: string;
    description: string;
    imageUrl: string | null;
    sortOrder: number;
  }>;
}

function isUniqueSlugViolation(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const pgErr = err as { code?: string; constraint?: string };
  if (pgErr.code !== '23505') return false;
  return !pgErr.constraint || pgErr.constraint.includes('slug');
}

export async function handleCreateRoom(
  request: Request,
  deps: CreateRoomDeps = defaultCreateDeps
): Promise<Response> {
  deps.validateServerEnv();

  const clientIp = deps.getTrustedClientIp(request);
  if (!clientIp) {
    return NextResponse.json(
      { error: 'Unable to verify client network identity.' },
      { status: 403 }
    );
  }

  const rl = await deps.checkRateLimit(clientIp, {
    prefix: 'vb:ratelimit:rooms:create',
    requests: 10,
    window: '1 m',
    failClosed: true,
  });

  if (!rl.success) {
    if (rl.unavailable) {
      return NextResponse.json(
        { error: 'Service temporarily unavailable. Please try again shortly.' },
        { status: 503 }
      );
    }
    return NextResponse.json(
      { error: 'Too many room creation requests. Please wait a moment.' },
      { status: 429 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON request body.' },
      { status: 400 }
    );
  }

  const parsed = createRoomSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed.',
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const maxChoices = data.votingMode === 'multiple' ? (data.maxChoices ?? 2) : 1;
  const creatorName = data.showCreator && data.creatorName ? data.creatorName : null;
  const pinHash = data.requirePin && data.pin ? await deps.hashPin(data.pin) : null;
  const roomSalt = deps.generateRoomSalt();
  const adminToken = deps.generateAdminToken();
  const adminTokenHash = deps.hashAdminToken(adminToken);

  const pool = deps.getRegistryPool();
  let client: PoolClient | undefined;

  try {
    client = await pool.connect();

    for (let attempt = 0; attempt < MAX_SLUG_RETRIES; attempt += 1) {
      const slug = deps.generateSlug(8);

      try {
        await client.query('BEGIN');

        const roomResult = await client.query<{
          id: string;
          slug: string;
          title: string;
          voting_mode: 'single' | 'multiple' | 'ranked';
          status: 'open' | 'paused' | 'closed';
          created_at: Date;
        }>(
          `INSERT INTO rooms (
            slug,
            title,
            description,
            creator_name,
            show_creator,
            voting_mode,
            max_choices,
            allow_write_in,
            protection_mode,
            require_name,
            voter_list_visibility,
            pin_hash,
            allow_edit_vote,
            show_live_results,
            allow_comments,
            show_live_counter,
            enable_turnstile,
            starts_at,
            ends_at,
            admin_token_hash,
            room_salt
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
            $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
          )
          RETURNING id, slug, title, voting_mode, status, created_at`,
          [
            slug,
            data.title,
            data.description,
            creatorName,
            data.showCreator,
            data.votingMode,
            maxChoices,
            data.allowOther,
            data.duplicateMode,
            data.requireName,
            data.voterListVisibility,
            pinHash,
            data.allowEdit,
            data.showLiveResults,
            data.allowComments,
            data.showLiveCount,
            data.enableTurnstile,
            data.startsAt ? new Date(data.startsAt) : null,
            data.endsAt ? new Date(data.endsAt) : null,
            adminTokenHash,
            roomSalt,
          ]
        );

        const createdRoom = roomResult.rows[0];

        for (let i = 0; i < data.options.length; i += 1) {
          const opt = data.options[i];
          await client.query(
            `INSERT INTO room_options (room_id, label, description, image_url, sort_order)
             VALUES ($1, $2, $3, $4, $5)`,
            [createdRoom.id, opt.label, opt.description, opt.imageUrl || null, i]
          );
        }

        await client.query('COMMIT');

        return NextResponse.json(
          {
            slug: createdRoom.slug,
            adminToken,
            room: {
              slug: createdRoom.slug,
              title: createdRoom.title,
              votingMode: createdRoom.voting_mode,
              requiresPin: Boolean(pinHash),
              status: createdRoom.status,
              createdAt: createdRoom.created_at,
            },
          },
          { status: 201 }
        );
      } catch (err) {
        await client.query('ROLLBACK').catch(() => undefined);

        if (isUniqueSlugViolation(err) && attempt < MAX_SLUG_RETRIES - 1) {
          continue;
        }

        if (isUniqueSlugViolation(err)) {
          return NextResponse.json(
            { error: 'Could not allocate a unique room code. Please try again.' },
            { status: 503 }
          );
        }

        console.error('[VoteBox] Failed to create room.');
        return NextResponse.json(
          { error: 'Failed to create voting room.' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Could not allocate a unique room code. Please try again.' },
      { status: 503 }
    );
  } catch {
    console.error('[VoteBox] Failed to acquire registry database connection.');
    return NextResponse.json(
      { error: 'Failed to create voting room.' },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}

export async function handleGetRoom(
  request: Request,
  slug: string,
  deps: GetRoomDeps = defaultGetDeps
): Promise<Response> {
  deps.validateServerEnv();

  if (!slug || !SLUG_REGEX.test(slug)) {
    return NextResponse.json({ error: 'Invalid room slug.' }, { status: 400 });
  }

  const clientIp = deps.getTrustedClientIp(request);
  if (clientIp) {
    const rl = await deps.checkRateLimit(clientIp, {
      prefix: 'vb:ratelimit:rooms:get',
      requests: 60,
      window: '1 m',
      failClosed: false,
    });
    if (!rl.success && !rl.unavailable) {
      return NextResponse.json(
        { error: 'Too many requests. Please wait a moment.' },
        { status: 429 }
      );
    }
  }

  try {
    const metaCacheKey = cacheKeys.roomMeta(slug);
    let cachedMeta = await deps.getCachedJson<CachedRoomMeta>(metaCacheKey);

    if (!cachedMeta) {
      const roomRes = await deps.queryRegistry<PublicRoomRow>(
        `SELECT
          id,
          slug,
          title,
          description,
          creator_name,
          show_creator,
          voting_mode,
          max_choices,
          allow_write_in,
          protection_mode,
          require_name,
          voter_list_visibility,
          (pin_hash IS NOT NULL) AS has_pin,
          allow_edit_vote,
          show_live_results,
          allow_comments,
          show_live_counter,
          enable_turnstile,
          status,
          starts_at,
          ends_at
        FROM rooms
        WHERE slug = $1
        LIMIT 1`,
        [slug]
      );

      const room = roomRes.rows[0];
      if (!room) {
        return NextResponse.json({ error: 'Voting room not found.' }, { status: 404 });
      }

      const optionsRes = await deps.queryRegistry<RoomOptionRow>(
        `SELECT id, label, description, image_url, sort_order
         FROM room_options
         WHERE room_id = $1
         ORDER BY sort_order ASC`,
        [room.id]
      );

      cachedMeta = {
        roomId: room.id,
        slug: room.slug,
        title: room.title,
        description: room.description,
        showCreator: room.show_creator,
        creatorName: room.show_creator ? room.creator_name : null,
        votingMode: room.voting_mode,
        maxChoices: room.max_choices,
        allowOther: room.allow_write_in,
        duplicateMode: room.protection_mode,
        requireName: room.require_name,
        voterListVisibility: room.voter_list_visibility,
        requiresPin: room.has_pin,
        allowEdit: room.allow_edit_vote,
        showLiveResults: room.show_live_results,
        allowComments: room.allow_comments,
        showLiveCount: room.show_live_counter,
        enableTurnstile: room.enable_turnstile,
        status: room.status,
        startsAt: room.starts_at,
        endsAt: room.ends_at,
        options: optionsRes.rows.map((opt) => ({
          id: opt.id,
          label: opt.label,
          description: opt.description,
          imageUrl: opt.image_url,
          sortOrder: opt.sort_order,
        })),
      };

      await deps.setCachedJson(metaCacheKey, cachedMeta, ROOM_META_CACHE_TTL_SECONDS);
    }

    let voteCount: number | null = null;
    if (cachedMeta.showLiveCount) {
      const countCacheKey = cacheKeys.roomLiveCount(slug);
      const cachedCount = await deps.getCachedJson<number>(countCacheKey);

      if (typeof cachedCount === 'number') {
        voteCount = cachedCount;
      } else {
        const countRes = await deps.queryRegistry<CountRow>(
          `SELECT COUNT(*)::int AS total_votes
           FROM voter_registry
           WHERE room_id = $1`,
          [cachedMeta.roomId]
        );
        voteCount = countRes.rows[0]?.total_votes ?? 0;
        await deps.setCachedJson(countCacheKey, voteCount, ROOM_LIVE_COUNT_CACHE_TTL_SECONDS);
      }
    }

    return NextResponse.json(
      {
        room: {
          slug: cachedMeta.slug,
          title: cachedMeta.title,
          description: cachedMeta.description,
          showCreator: cachedMeta.showCreator,
          creatorName: cachedMeta.creatorName,
          votingMode: cachedMeta.votingMode,
          maxChoices: cachedMeta.maxChoices,
          allowOther: cachedMeta.allowOther,
          duplicateMode: cachedMeta.duplicateMode,
          requireName: cachedMeta.requireName,
          voterListVisibility: cachedMeta.voterListVisibility,
          requiresPin: cachedMeta.requiresPin,
          allowEdit: cachedMeta.allowEdit,
          showLiveResults: cachedMeta.showLiveResults,
          allowComments: cachedMeta.allowComments,
          showLiveCount: cachedMeta.showLiveCount,
          enableTurnstile: cachedMeta.enableTurnstile,
          status: cachedMeta.status,
          startsAt: cachedMeta.startsAt,
          endsAt: cachedMeta.endsAt,
          voteCount,
          options: cachedMeta.options,
        },
      },
      { status: 200 }
    );
  } catch {
    console.error('[VoteBox] Failed to fetch room metadata.');
    return NextResponse.json(
      { error: 'Failed to load voting room.' },
      { status: 500 }
    );
  }
}
