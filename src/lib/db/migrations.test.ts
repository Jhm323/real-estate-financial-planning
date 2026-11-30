import { describe, expect, it } from "vitest";
import { listListings } from "./listingsRepo";
import { migrate } from "./migrations";
import { createPgliteDb } from "./pgliteDb";
import { getSectionOrder } from "./settingsRepo";

describe("migration 2: repair double-encoded JSON", () => {
  it("unwraps values stored as JSON strings and leaves good ones alone", async () => {
    const db = createPgliteDb();
    await migrate(db, 1);

    // What the buggy version wrote: JSON text wrapped in a JSON string.
    await db.query(
      `INSERT INTO listings (address_key, address, status, urls, sources, price_history, first_seen_at, last_seen_at)
       VALUES ('bad', 'Bad St', 'active', to_jsonb($1::text), to_jsonb($2::text), to_jsonb($3::text), '2026-11-01', '2026-11-01'),
              ('good', 'Good St', 'active', '["https://ok"]', '["redfin"]', '[]', '2026-11-01', '2026-11-01')`,
      ['["https://x"]', '["redfin"]', '[{"price":1,"seenAt":"2026-11-01"}]'],
    );
    await db.query("INSERT INTO settings (key, value) VALUES ('financeSectionOrder', to_jsonb($1::text))", ['["mortgage"]']);

    expect(await migrate(db, 2)).toBe(1);

    const byKey = Object.fromEntries((await listListings(db)).map((listing) => [listing.addressKey, listing]));
    expect(byKey.bad.urls).toEqual(["https://x"]);
    expect(byKey.bad.priceHistory).toEqual([{ price: 1, seenAt: "2026-11-01" }]);
    expect(byKey.good.urls).toEqual(["https://ok"]);
    expect((await getSectionOrder(db))[0]).toBe("mortgage");
    await db.end();
  });
});
