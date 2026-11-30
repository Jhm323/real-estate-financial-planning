import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it } from "vitest";
import { verifiedUser } from "./claims";

const ALLOWED = "a@b.com";

function fakeClient(result: { data: unknown; error: unknown }): SupabaseClient {
  return { auth: { getClaims: async () => result } } as unknown as SupabaseClient;
}

const withClaims = (claims: Record<string, unknown>) => fakeClient({ data: { claims }, error: null });

describe("verifiedUser", () => {
  process.env.ALLOWED_EMAILS = ALLOWED;

  it("returns an allow-listed user", async () => {
    expect(await verifiedUser(withClaims({ sub: "u1", email: ALLOWED }))).toEqual({ id: "u1", email: ALLOWED });
  });

  it("rejects someone not on the list", async () => {
    expect(await verifiedUser(withClaims({ sub: "u2", email: "x@y.com" }))).toBeNull();
  });

  it("rejects a missing or invalid session", async () => {
    expect(await verifiedUser(fakeClient({ data: null, error: null }))).toBeNull();
    expect(await verifiedUser(fakeClient({ data: null, error: new Error("bad signature") }))).toBeNull();
  });
});
