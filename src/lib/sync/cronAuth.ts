import { timingSafeEqual } from "node:crypto";

const MIN_SECRET_LENGTH = 16;

/**
 * Vercel Cron sends `Authorization: Bearer <CRON_SECRET>`. Without a long
 * enough secret configured, nothing is allowed (fail closed).
 */
export function isAuthorizedCron(authorization: string | null, secret: string | undefined): boolean {
  if (!secret || secret.length < MIN_SECRET_LENGTH || !authorization) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(authorization);
  // Constant-time comparison so the secret can't be guessed byte by byte from timings.
  return given.length === expected.length && timingSafeEqual(given, expected);
}
