import 'server-only';
import { z } from 'zod';

const MIN_PEPPER_LENGTH = 32;

const productionEnvSchema = z.object({
  HASH_PEPPER: z.string().trim().min(MIN_PEPPER_LENGTH),
  REGISTRY_DATABASE_URL: z.string().trim().min(1),
  BALLOT_DATABASE_URI: z.string().trim().min(1),
  UPSTASH_REDIS_REST_URL: z.string().trim().url(),
  UPSTASH_REDIS_REST_TOKEN: z.string().trim().min(1),
  TURNSTILE_SECRET_KEY: z.string().trim().min(1),
});

export type TrustedProxyPlatform = 'vercel' | 'cloudflare' | 'cloudflare-vercel' | 'custom';

let warnedDevPepper = false;
let warnedMissingRedis = false;

/**
 * Lazily validates required production environment variables at runtime.
 * Never logs or includes secret values in thrown errors.
 */
export function validateServerEnv(): void {
  if (process.env.NODE_ENV !== 'production') {
    return;
  }

  const parsed = productionEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const invalidKeys = Array.from(
      new Set(parsed.error.issues.map((issue) => String(issue.path[0] ?? 'UNKNOWN')))
    );
    throw new Error(
      `[VoteBox] Missing or invalid required production environment variables: ${invalidKeys.join(', ')}`
    );
  }
}

export function getHashPepper(): string {
  validateServerEnv();
  const pepper = process.env.HASH_PEPPER?.trim();
  if (pepper && pepper.length >= MIN_PEPPER_LENGTH) {
    return pepper;
  }

  if (!warnedDevPepper) {
    warnedDevPepper = true;
    console.warn(
      '[VoteBox] HASH_PEPPER is missing or shorter than 32 characters; using development-only fallback.'
    );
  }

  return pepper || 'votebox-dev-pepper-change-in-prod';
}

export function getRegistryDatabaseUrl(): string {
  validateServerEnv();
  const url = process.env.REGISTRY_DATABASE_URL?.trim();
  if (!url) {
    throw new Error('REGISTRY_DATABASE_URL is not configured. Set it before querying DB 1.');
  }
  return url;
}

export function getRegistryDatabaseCaCert(): string | undefined {
  const raw = process.env.REGISTRY_DATABASE_CA_CERT?.trim();
  if (!raw) return undefined;
  return raw.replace(/\\n/g, '\n');
}

export function getBallotDatabaseUri(): string {
  validateServerEnv();
  const uri = process.env.BALLOT_DATABASE_URI?.trim();
  if (!uri) {
    throw new Error('BALLOT_DATABASE_URI is not configured. Set it before accessing DB 2.');
  }
  return uri;
}

export function getBallotDbName(): string {
  return process.env.BALLOT_DB_NAME?.trim() || 'votebox_ballots';
}

export function getRedisConfig(): { url: string; token: string } | null {
  validateServerEnv();
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    if (!warnedMissingRedis) {
      warnedMissingRedis = true;
      console.warn(
        '[VoteBox] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN not set; Redis caching and rate limiting are running in degraded fallback mode.'
      );
    }
    return null;
  }

  return { url, token };
}

export function getTrustedProxyConfig(): {
  platform: TrustedProxyPlatform;
  trustedHops: number;
} {
  const rawPlatform = process.env.TRUSTED_PROXY_PLATFORM?.trim().toLowerCase();
  const platform: TrustedProxyPlatform =
    rawPlatform === 'cloudflare' ||
    rawPlatform === 'cloudflare-vercel' ||
    rawPlatform === 'custom'
      ? rawPlatform
      : 'vercel';

  const parsedHops = Number.parseInt(process.env.TRUSTED_PROXY_HOPS ?? '1', 10);
  const trustedHops = Number.isFinite(parsedHops) && parsedHops >= 0 ? parsedHops : 1;

  return { platform, trustedHops };
}

export function getAllowedMediaConfig(): {
  cloudinaryCloudName: string | undefined;
  allowedHosts: string[];
} {
  const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim() || undefined;
  const rawHosts =
    process.env.MEDIA_ALLOWED_HOSTS?.trim() ||
    process.env.NEXT_PUBLIC_MEDIA_CDN_HOST?.trim() ||
    '';

  const allowedHosts = rawHosts
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  return { cloudinaryCloudName, allowedHosts };
}
