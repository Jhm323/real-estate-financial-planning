import { describe, expect, it } from "vitest";
import { listListings } from "@/lib/db/listingsRepo";
import { makeTestDb } from "@/lib/db/testDb";
import { ingestEmails, totalCounts } from "./ingest";
import { loadFixture } from "./parsers/fixtures/load";
import type { RawEmail } from "./types";

const redfin: RawEmail = {
  id: "r1",
  from: "listings@redfin.com",
  subject: "Price decrease",
  receivedAt: "2026-11-20T00:00:00Z",
  text: loadFixture("redfin-alert.txt"),
};

const newsletter: RawEmail = {
  id: "n1",
  from: "news@example.com",
  subject: "Weekly news",
  receivedAt: "2026-11-20T00:00:00Z",
  text: "Nothing to see",
};

describe("ingestEmails", () => {
  it("records listings and reports what happened per email", async () => {
    const db = await makeTestDb();
    const reports = await ingestEmails(db, [redfin, newsletter]);

    expect(reports[0]).toMatchObject({ parser: "redfin", counts: { created: 3, updated: 0, duplicate: 0 } });
    expect(reports[1]).toEqual({
      emailId: "n1",
      subject: "Weekly news",
      counts: { created: 0, updated: 0, duplicate: 0 },
    });
    expect(await listListings(db)).toHaveLength(3);
  });

  it("is safe to re-run on the same emails", async () => {
    const db = await makeTestDb();
    await ingestEmails(db, [redfin]);
    expect(totalCounts(await ingestEmails(db, [redfin]))).toEqual({ created: 0, updated: 0, duplicate: 3 });
  });

  it("merges the same home across emails", async () => {
    const db = await makeTestDb();
    const later = { ...redfin, id: "r2", receivedAt: "2026-11-21T00:00:00Z" };
    expect(totalCounts(await ingestEmails(db, [redfin, later]))).toEqual({ created: 3, updated: 3, duplicate: 0 });
  });
});
