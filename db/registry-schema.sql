-- ==============================================================================
-- VoteBox DB 1 — Room & Voter Registry Schema (PostgreSQL / Supabase / Neon)
-- CRITICAL INVARIANT: NEVER store ballot choices or option_id selections here.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  creator_name TEXT,
  show_creator BOOLEAN NOT NULL DEFAULT TRUE,
  voting_mode TEXT NOT NULL CHECK (voting_mode IN ('single', 'multiple', 'ranked')),
  max_choices INTEGER NOT NULL DEFAULT 1,
  allow_write_in BOOLEAN NOT NULL DEFAULT FALSE,
  protection_mode TEXT NOT NULL DEFAULT 'strict' CHECK (protection_mode IN ('strict', 'soft')),
  require_name BOOLEAN NOT NULL DEFAULT TRUE,
  voter_list_visibility TEXT NOT NULL DEFAULT 'public' CHECK (voter_list_visibility IN ('public', 'voters_only', 'hidden')),
  pin_hash TEXT,
  allow_edit_vote BOOLEAN NOT NULL DEFAULT FALSE,
  show_live_results BOOLEAN NOT NULL DEFAULT TRUE,
  allow_comments BOOLEAN NOT NULL DEFAULT TRUE,
  show_live_counter BOOLEAN NOT NULL DEFAULT TRUE,
  enable_turnstile BOOLEAN NOT NULL DEFAULT TRUE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'paused', 'closed')),
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  admin_token_hash TEXT NOT NULL,
  room_salt TEXT NOT NULL,
  blocked_attempts INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_rooms_schedule_order CHECK (ends_at IS NULL OR starts_at IS NULL OR ends_at > starts_at)
);

CREATE TABLE IF NOT EXISTS room_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_room_options_room_order ON room_options (room_id, sort_order);

-- Stores participation only. Zero choice/ballot columns are permitted in this table.
-- registered_at must be explicitly supplied using bucketTimestamp() (5-minute window).
CREATE TABLE IF NOT EXISTS voter_registry (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  voter_name TEXT,
  duplicate_hash TEXT NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_voter_registry_room_dup_hash
  ON voter_registry (room_id, duplicate_hash);

CREATE INDEX IF NOT EXISTS idx_voter_registry_room_name
  ON voter_registry (room_id, voter_name);
