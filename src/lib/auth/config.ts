/** Supabase project settings. The publishable key is safe in the browser; data access is server-only anyway. */
export function supabaseConfig(): { url: string; publishableKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be set.");
  }
  return { url, publishableKey };
}

/**
 * Only these accounts get in, even if someone re-enables public sign-up in
 * Supabase by mistake. Unset means nobody does (fail closed).
 */
export function isAllowedEmail(email: string | undefined, allowList = process.env.ALLOWED_EMAILS): boolean {
  if (!email || !allowList) return false;
  const allowed = allowList.split(",").map((entry) => entry.trim().toLowerCase()).filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

/** Where to send someone after login; only same-site paths, so the link can't bounce users elsewhere. */
export function safeNextPath(next: unknown): string {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.includes("\\")) return "/";
  return next;
}
