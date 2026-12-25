import 'server-only';

const TURNSTILE_VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export interface TurnstileVerificationResult {
  success: boolean;
  errorCodes?: string[];
}

interface CloudflareSiteverifyResponse {
  success: boolean;
  'error-codes'?: string[];
}

/**
 * Verifies a Cloudflare Turnstile token server-side via the siteverify API.
 * - In non-production, if TURNSTILE_SECRET_KEY is missing, allows a dev-only bypass with warning.
 * - In production, fails closed if TURNSTILE_SECRET_KEY is missing or verification fails.
 */
export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<TurnstileVerificationResult> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  if (!secretKey) {
    if (process.env.NODE_ENV !== 'production') {
      console.warn(
        '[VoteBox] TURNSTILE_SECRET_KEY is not set; bypassing Turnstile verification in non-production mode.'
      );
      return { success: true };
    }
    return { success: false, errorCodes: ['missing-input-secret'] };
  }

  if (!token || !token.trim()) {
    return { success: false, errorCodes: ['missing-input-response'] };
  }

  const body = new URLSearchParams();
  body.set('secret', secretKey);
  body.set('response', token.trim());
  if (remoteIp) {
    body.set('remoteip', remoteIp);
  }

  try {
    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      cache: 'no-store',
    });

    if (!response.ok) {
      return { success: false, errorCodes: [`http-${response.status}`] };
    }

    const data = (await response.json()) as CloudflareSiteverifyResponse;
    return {
      success: Boolean(data.success),
      errorCodes: data['error-codes'],
    };
  } catch (err) {
    console.error('[VoteBox] Turnstile verification request failed:', err);
    return { success: false, errorCodes: ['network-error'] };
  }
}
