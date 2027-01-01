import crypto from 'crypto';

const DEV_AUTH_SECRET = 'openstr-dev-secret-key-change-in-production-32ch';

/** Values from .env.production.example and the old code fallback: never valid in production. */
function isPlaceholder(value: string): boolean {
  return value === DEV_AUTH_SECRET || /^CHANGE_ME/i.test(value);
}

/**
 * The secret Better Auth signs sessions with.
 * In production it must be set (BETTER_AUTH_SECRET, or JWT_SECRET for older
 * installs), at least 32 characters, and not a placeholder; otherwise the
 * API refuses to start. Development falls back to a fixed dev value.
 */
export function resolveAuthSecret(env: NodeJS.ProcessEnv = process.env): string {
  const secret = env.BETTER_AUTH_SECRET || env.JWT_SECRET;
  if (env.NODE_ENV !== 'production') return secret || DEV_AUTH_SECRET;

  if (!secret) {
    throw new Error('BETTER_AUTH_SECRET must be set in production. Generate one with: openssl rand -base64 32');
  }
  if (isPlaceholder(secret) || secret.length < 32) {
    throw new Error('BETTER_AUTH_SECRET is a placeholder or shorter than 32 characters. Generate one with: openssl rand -base64 32');
  }
  return secret;
}

/** Constant-time check of a shared secret. False when no secret is configured. */
export function matchesSecret(provided: unknown, expected: string | undefined): boolean {
  if (!expected || typeof provided !== 'string') return false;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
