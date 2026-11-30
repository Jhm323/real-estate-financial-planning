import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { missingSettings } from "@/lib/setup/requiredSettings";
import { verifiedUser, type SignedInUser } from "./claims";
import { createSupabaseServerClient } from "./supabaseServer";

export type { SignedInUser };

/** The signed-in, allow-listed user, or null. Cached so a page and its header check once per request. */
export const getCurrentUser = cache(async (): Promise<SignedInUser | null> => {
  // Marks the render as per-request before Supabase reads the clock (token expiry),
  // which Next.js 16 otherwise rejects during prerendering.
  await connection();
  // Before setup there is nobody to be; the proxy shows the setup page instead.
  if (missingSettings().length > 0) return null;
  return verifiedUser(await createSupabaseServerClient());
});

/**
 * Guard for every page loader and server action. The proxy already redirects
 * signed-out visitors, but server actions are reachable by direct POST, so each
 * one checks again here.
 */
export async function requireUser(): Promise<SignedInUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
