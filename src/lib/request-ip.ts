import 'server-only';
import { isIP } from 'node:net';
import { getTrustedProxyConfig } from '@/lib/env';

function parseSingleValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.includes(',') || /\s/.test(trimmed)) {
    return null;
  }
  return isIP(trimmed) !== 0 ? trimmed : null;
}

function parseRightmostTrustedIp(headerValue: string | null, hopsFromRight: number): string | null {
  if (!headerValue || hopsFromRight < 1) return null;
  const parts = headerValue
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length === 0) return null;
  const targetIndex = parts.length - hopsFromRight;
  if (targetIndex < 0) return null;
  return parseSingleValidIp(parts[targetIndex]);
}

/**
 * Extracts and validates the client IPv4/IPv6 address from explicitly trusted
 * proxy headers based on deployment topology (Vercel / Cloudflare-in-front-of-Vercel).
 *
 * - Never trusts arbitrary client-supplied leftmost X-Forwarded-For values.
 * - Returns `null` in production if a trusted client IP cannot be established
 *   (callers on sensitive write endpoints must fail closed rather than using a shared bucket).
 */
export function getTrustedClientIp(request: Request): string | null {
  const { platform, trustedHops } = getTrustedProxyConfig();

  if (platform === 'cloudflare' || platform === 'cloudflare-vercel') {
    const cfIp = parseSingleValidIp(request.headers.get('cf-connecting-ip'));
    if (cfIp) return cfIp;
  }

  if (platform === 'vercel') {
    const vercelIp = parseRightmostTrustedIp(
      request.headers.get('x-vercel-forwarded-for'),
      1
    );
    if (vercelIp) return vercelIp;
  }

  if (platform === 'custom') {
    const customIp = parseRightmostTrustedIp(
      request.headers.get('x-forwarded-for'),
      trustedHops
    );
    if (customIp) return customIp;
  }

  if (process.env.NODE_ENV !== 'production') {
    const realIp = parseSingleValidIp(request.headers.get('x-real-ip'));
    if (realIp) return realIp;
    const devForwarded = parseRightmostTrustedIp(
      request.headers.get('x-forwarded-for'),
      1
    );
    if (devForwarded) return devForwarded;
    return '127.0.0.1';
  }

  return null;
}
