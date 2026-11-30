import { afterEach, describe, expect, it, vi } from "vitest";

const runListingSync = vi.fn();
vi.mock("@/lib/sync/runListingSync", () => ({
  runListingSync: (deps: unknown) => runListingSync(deps),
  describeReport: () => "",
}));
vi.mock("@/lib/db/client", () => ({ getDb: () => ({}) }));

const { GET } = await import("./route");

const call = (authorization?: string) =>
  GET(new Request("https://example.com/api/cron/sync", { headers: authorization ? { authorization } : {} }));

afterEach(() => {
  vi.unstubAllEnvs();
  runListingSync.mockReset();
});

describe("GET /api/cron/sync", () => {
  it("refuses requests without the cron secret and does no work", async () => {
    vi.stubEnv("CRON_SECRET", "a-long-random-secret-value");
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong-secret-value-xxxxx")).status).toBe(401);
    expect(runListingSync).not.toHaveBeenCalled();
  });

  it("runs the sync and reports totals", async () => {
    vi.stubEnv("CRON_SECRET", "a-long-random-secret-value");
    vi.spyOn(console, "log").mockImplementation(() => {});
    runListingSync.mockResolvedValue({
      emails: 2,
      totals: { created: 1, updated: 0, duplicate: 4 },
      reports: [],
      geocode: { found: 1, notFound: 0, failed: 0 },
    });

    const response = await call("Bearer a-long-random-secret-value");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      emails: 2,
      totals: { created: 1, updated: 0, duplicate: 4 },
      geocode: { found: 1, notFound: 0, failed: 0 },
    });
  });

  it("returns a safe error message when the sync fails", async () => {
    vi.stubEnv("CRON_SECRET", "a-long-random-secret-value");
    vi.spyOn(console, "error").mockImplementation(() => {});
    runListingSync.mockRejectedValue(new Error("invalid_grant"));

    const response = await call("Bearer a-long-random-secret-value");
    expect(response.status).toBe(500);
    expect((await response.json()).error).toMatch(/Gmail sign-in expired/);
  });
});
