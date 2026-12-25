# VoteBox — Antigravity Structured Build Guide

Place this file in the **root directory** of your project so Antigravity always follows the exact architecture, security boundaries, and UI structure while building VoteBox.

---

## 1. Project Identity & Core Goal
- **Name:** VoteBox
- **Goal:** Zero-login, mobile-first anonymous voting platform with optional public creator info, optional public "Who Voted" list, same-Wi-Fi friendly anti-duplicate protection, and strict separation between voter identity and ballot choice.
- **Languages:** English (`EN`) and Bangla (`বাংলা`) toggle across all user-facing UI.
- **Themes:** Light Mode and Dark Mode (Tailwind `class` strategy).

---

## 2. Tech Stack (Free-Tier First)
- **Framework:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Validation:** Zod (strict server-side schema validation on every API route)
- **DB 1 (Registry & Rooms):** Supabase or Neon (PostgreSQL) via `pg` (strictly parameterized SQL queries)
- **DB 2 (Secret Ballot Box):** MongoDB Atlas (M0 free) via `mongodb` driver (physically separate database)
- **Cache & Rate Limiting:** Upstash Redis (`@upstash/redis` + `@upstash/ratelimit`)
- **Bot Protection:** Cloudflare Turnstile
- **Media Storage:** Cloudinary or Cloudflare R2 (WebP re-encoded, isolated CDN domain)
- **QR Code:** `qrcode` / `qrcode.react` (client-side PNG download)

---

## 3. Recommended Folder Structure
```text
votebox/
├── ARCHITECTURE_AND_BUILD_GUIDE.md   # This file (always keep in root)
├── design-reference/                 # Unzipped Stitch HTML/MD files (reference only)
├── public/
├── src/
│   ├── app/
│   │   ├── (marketing)/              # Public SEO pages (SSR/SSG)
│   │   │   ├── page.tsx              # Screen 1: Landing / Home
│   │   │   ├── templates/[slug]/     # Programmatic SEO template pages
│   │   │   ├── vs/[competitor]/      # Comparison SEO pages
│   │   │   ├── privacy/page.tsx
│   │   │   └── terms/page.tsx
│   │   ├── create/page.tsx           # Screen 2: Create Voting Room
│   │   ├── created/[slug]/page.tsx   # Screen 3: Room Created / Share (noindex)
│   │   ├── v/[slug]/                 # Voting Room Routes (noindex)
│   │   │   ├── page.tsx              # Screen 4 & 5: Entry Gate + Active Ballot
│   │   │   ├── confirm/page.tsx      # Screen 6: Post-Vote Confirmation
│   │   │   └── results/page.tsx      # Screen 7: Results & Who Voted
│   │   ├── admin/[slug]/page.tsx     # Screen 8: Creator Admin Panel (noindex)
│   │   └── api/
│   │       ├── rooms/route.ts        # POST create room
│   │       ├── rooms/[slug]/route.ts # GET public room metadata
│   │       ├── vote/route.ts         # POST decoupled anonymous vote
│   │       ├── verify/route.ts       # GET verify receipt hash in DB 2
│   │       ├── upload/route.ts       # POST secure magic-byte image upload
│   │       └── admin/[slug]/route.ts # PATCH/DELETE admin actions
│   ├── components/
│   │   ├── ui/                       # Reusable buttons, modals, toggles
│   │   ├── voting/                   # Option cards, timer, receipt card
│   │   └── layout/                   # Header (EN|বাংলা, Theme), Footer, DeveloperCard
│   └── lib/
│       ├── env.ts                    # Centralized runtime env validation
│       ├── db-registry.ts            # DB 1 connection (PostgreSQL)
│       ├── db-ballot.ts              # DB 2 connection (MongoDB)
│       ├── redis.ts                  # Upstash Redis cache + rate limiter
│       ├── request-ip.ts             # Trusted proxy client IP extraction
│       ├── crypto.ts                 # SHA-256 salted hash, scrypt PIN, receipt & token gen
│       ├── validation.ts             # Zod schemas + media CDN URL guard
│       ├── rooms-service.ts          # Room creation & metadata service
│       ├── turnstile.ts              # Cloudflare Turnstile verification
│       ├── upload-security.ts        # Magic-byte image validation (JPEG/PNG/WebP)
│       └── i18n.ts                   # EN | বাংলা dictionary helper
```

---

## 4. Database Separation Rules (CRITICAL — DO NOT VIOLATE)

### DB 1 — Registry & Rooms (`src/lib/db-registry.ts`)
Stores metadata and participation tracking ONLY. **NEVER store `option_id` or `choice_payload` here.**
- `rooms`: `id`, `slug`, `title`, `description`, `creator_name`, `show_creator`, `voting_mode` (`single|multiple|ranked`), `max_choices`, `allow_write_in`, `protection_mode` (`strict|soft`), `require_name`, `voter_list_visibility` (`public|voters_only|hidden`), `pin_hash`, `allow_edit_vote`, `show_live_results`, `allow_comments`, `show_live_counter`, `enable_turnstile`, `status` (`open|paused|closed`), `starts_at`, `ends_at`, `admin_token_hash`, `room_salt`, `blocked_attempts`, `created_at`
- `room_options`: `id`, `room_id`, `label`, `description`, `image_url`, `sort_order`
- `voter_registry`: `id`, `room_id`, `voter_name` (nullable), `duplicate_hash` (SHA-256 of `HASH_PEPPER:room_salt:ipOrDevice`), `registered_at` (5-minute bucketed via `bucketTimestamp()`)

### DB 2 — Secret Ballot Box (`src/lib/db-ballot.ts`)
Physically separate database. **NEVER store `voter_id`, `voter_name`, `ip_address`, `user_agent`, or `duplicate_hash` here.**
- `ballots`: `_id` (UUID v4 string, never ObjectId), `roomSlug`, `choices` (option id(s) or rank array), `writeInText`, `receiptHash`, `bucketedAt` (5-minute bucketed via `bucketTimestamp()`)
- `anonymous_comments`: `_id` (UUID v4 string, never ObjectId), `roomSlug`, `commentText`, `isApproved` (boolean), `bucketedAt` (5-minute bucketed via `bucketTimestamp()`)

---

## 5. Step-by-Step Build Order for Antigravity
1. **Bootstrap:** Initialize Next.js App Router + TypeScript + Tailwind CSS + ESLint. Convert Stitch HTML screens from `design-reference/` into clean React components in `src/components/`.
2. **Environment Variables:** Create `.env.example` with placeholders for `HASH_PEPPER`, `REGISTRY_DATABASE_URL`, `BALLOT_DATABASE_URI`, `BALLOT_DB_NAME`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `TURNSTILE_SECRET_KEY`, `CLOUDINARY_*` (and optional `MEDIA_ALLOWED_HOSTS` / `TRUSTED_PROXY_PLATFORM`). Never commit real secrets.
3. **Security Libs:** Build `env.ts`, `crypto.ts`, `redis.ts`, `request-ip.ts`, `turnstile.ts`, and `upload-security.ts` first.
4. **Core API Flow:**
   - `POST /api/rooms` → Validate with Zod, generate `slug`, random `salt`, and high-entropy `adminToken` (store only `sha256(adminToken)`). Return the plain `adminToken` **once**.
   - `POST /api/vote` → Check Upstash rate limit → Verify Turnstile token → Validate room status/PIN → Compute `duplicate_hash` using `room.salt` → Insert participation row into **DB 1** → Independently insert anonymous ballot + `receipt_hash` into **DB 2** → Increment live count in Redis → Return `receipt_hash`.
5. **SEO & Headers:** Add `metadata` + JSON-LD (`SoftwareApplication`, `FAQPage`) on `(marketing)` pages. Set `X-Robots-Tag: noindex, nofollow` and `Referrer-Policy: no-referrer` via `next.config` / middleware on `/admin/*` and `/created/*`.
6. **Testing & Codex Security Pass:** Run automated checks for XSS, broken auth on `/api/admin/*`, SVG upload rejection, rate-limit enforcement, and verifying zero correlation fields exist in DB 2.