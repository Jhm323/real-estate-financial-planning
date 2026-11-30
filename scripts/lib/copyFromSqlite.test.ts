import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";
import { addIncome, listBudgetItems, listIncomes } from "@/lib/db/budgetRepo";
import { listMarks } from "@/lib/db/listingNotesRepo";
import { listListings } from "@/lib/db/listingsRepo";
import { listLocations } from "@/lib/db/locationsRepo";
import { getSectionOrder } from "@/lib/db/settingsRepo";
import { makeTestDb } from "@/lib/db/testDb";
import { copyFromSqlite } from "./copyFromSqlite";

/** The old local schema, as the SQLite version of the app created it. */
function oldSqlite() {
  const sqlite = new Database(":memory:");
  sqlite.exec(`
    CREATE TABLE listings (address_key TEXT PRIMARY KEY, address TEXT NOT NULL, city TEXT, state TEXT, zip TEXT,
      price INTEGER, beds REAL, baths REAL, sqft INTEGER, hoa_monthly INTEGER, status TEXT NOT NULL, urls TEXT NOT NULL,
      photo_url TEXT, sources TEXT NOT NULL, price_history TEXT NOT NULL, first_seen_at TEXT NOT NULL, last_seen_at TEXT NOT NULL);
    CREATE TABLE sightings (source TEXT, source_ref TEXT, address_key TEXT, seen_at TEXT, payload TEXT);
    CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE income_sources (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, projected_monthly REAL, actual_monthly REAL, notes TEXT);
    CREATE TABLE budget_items (id INTEGER PRIMARY KEY AUTOINCREMENT, group_name TEXT, name TEXT, amount REAL, every_count INTEGER,
      every_unit TEXT, bucket TEXT, is_housing INTEGER, notes TEXT);
    CREATE TABLE listing_notes (address_key TEXT PRIMARY KEY, favorite INTEGER, note TEXT, updated_at TEXT);
  `);
  sqlite.prepare("INSERT INTO listings VALUES ('1 elm st 28146','1 Elm St','Salisbury','NC','28146',250000,3,2,1500,NULL,'active',?,NULL,?,?,'2026-11-01','2026-11-02')")
    .run('["https://x.example/1"]', '["redfin"]', '[{"price":250000,"seenAt":"2026-11-01"}]');
  sqlite.prepare("INSERT INTO sightings VALUES ('redfin','m1','1 elm st 28146','2026-11-01',?)").run('{"address":"1 Elm St"}');
  sqlite.prepare("INSERT INTO settings VALUES ('financeSectionOrder', ?)").run('["mortgage","overview"]');
  sqlite.prepare("INSERT INTO income_sources (id, name, projected_monthly, actual_monthly) VALUES (5, 'Pay', 5000, 4900)").run();
  sqlite.prepare("INSERT INTO budget_items VALUES (3,'bills','Rent',1950,1,'month','needs',1,NULL)").run();
  sqlite.prepare("INSERT INTO listing_notes VALUES ('1 elm st 28146', 1, 'Nice yard', '2026-11-03')").run();
  return sqlite;
}

describe("copyFromSqlite", () => {
  it("copies every table, converting JSON and booleans", async () => {
    const db = await makeTestDb();
    const counts = await copyFromSqlite(oldSqlite(), db);

    expect(counts).toEqual({
      listings: 1, sightings: 1, settings: 1, income_sources: 1, budget_items: 1, listing_notes: 1, listing_locations: 0,
    });
    const [listing] = await listListings(db);
    expect(listing.priceHistory).toEqual([{ price: 250000, seenAt: "2026-11-01" }]);
    expect((await listMarks(db)).get("1 elm st 28146")).toEqual({ favorite: true, note: "Nice yard" });
    expect((await listBudgetItems(db))[0]).toMatchObject({ id: 3, isHousing: true });
    expect((await getSectionOrder(db))[0]).toBe("mortgage");
    expect((await listLocations(db)).size).toBe(0);
  });

  it("keeps ids and continues numbering after them", async () => {
    const db = await makeTestDb();
    await copyFromSqlite(oldSqlite(), db);
    const id = await addIncome(db, { name: "Side gig", projectedMonthly: 100, actualMonthly: 100 });
    expect(id).toBe(6);
    expect((await listIncomes(db)).map((income) => income.id)).toEqual([5, 6]);
  });

  it("refuses to copy into a database that already has data", async () => {
    const db = await makeTestDb();
    await copyFromSqlite(oldSqlite(), db);
    await expect(copyFromSqlite(oldSqlite(), db)).rejects.toThrow("already has data");
  });
});
