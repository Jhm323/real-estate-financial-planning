import type { SupabaseClient } from "@supabase/supabase-js";
import { isAllowedEmail } from "./config";

export interface SignedInUser {
  id: string;
  email: string;
}

/**
 * The allow-listed user behind the session cookie, or null.
 * getClaims() checks the token's signature against the project's public key (cached),
 * so it skips the network round trip getUser() makes; it still refreshes expired sessions.
 */
export async function verifiedUser(supabase: SupabaseClient): Promise<SignedInUser | null> {
  const { data, error } = await supabase.auth.getClaims();
  const email = data?.claims.email;
  if (error || !data || typeof email !== "string" || !isAllowedEmail(email)) return null;
  return { id: data.claims.sub, email };
}
