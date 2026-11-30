import { describe, expect, it, vi } from "vitest";
import { listLocations } from "@/lib/db/locationsRepo";
import { makeTestDb } from "@/lib/db/testDb";
import { loadFixture } from "@/lib/email/parsers/fixtures/load";
import type { RawEmail } from "@/lib/email/types";
import { describeReport, runListingSync } from "./runListingSync";

const email: RawEmail = {
  id: "r1",
  from: "listings@redfin.com",
  subject: "Price decrease",
  receivedAt: "2026-11-20T00:00:00Z",
  text: loadFixture("redfin-alert.txt"),
};

describe("runListingSync", () => {
  it("saves listings from email, then places them on the map", async () => {
    const db = await makeTestDb();
    const geocoder = vi.fn(async () => ({ lat: 35, lng: -80 }));
    const seen: string[] = [];

    const result = await runListingSync({
      db,
      fetchEmails: async () => [email],
      geocoder,
      onReport: (report) => seen.push(report.emailId),
    });

    expect(result).toMatchObject({ emails: 1, totals: { created: 3, updated: 0, duplicate: 0 } });
    expect(result.geocode).toEqual({ found: 3, notFound: 0, failed: 0 });
    expect(seen).toEqual(["r1"]);
    expect((await listLocations(db)).size).toBe(3);
  });

  it("is a no-op the second time", async () => {
    const db = await makeTestDb();
    const deps = { db, fetchEmails: async () => [email], geocoder: async () => ({ lat: 35, lng: -80 }) };
    await runListingSync(deps);
    const again = await runListingSync(deps);
    expect(again.totals).toEqual({ created: 0, updated: 0, duplicate: 3 });
    expect(again.geocode).toEqual({ found: 0, notFound: 0, failed: 0 });
  });
});

describe("describeReport", () => {
  it("summarizes an email", () => {
    expect(
      describeReport({ emailId: "x", subject: "Hi", parser: "redfin", counts: { created: 1, updated: 2, duplicate: 3 } }),
    ).toMatch(/^Hi\s+redfin: 1 new, 2 updated, 3 already seen$/);
  });
});
