import { migrate } from "./migrations";
import { createPgliteDb } from "./pgliteDb";
import type { Db } from "./sql";

const TABLES = [
  "listings",
  "sightings",
  "settings",
  "income_sources",
  "budget_items",
  "listing_notes",
  "listing_locations",
  "listing_edits",
];

// One in-memory Postgres per test file: starting one per test runs workers out of memory.
let shared: Promise<Db> | undefined;

async function sharedDb(): Promise<Db> {
  shared ??= (async () => {
    const db = createPgliteDb();
    await migrate(db);
    return db;
  })();
  return shared;
}

/** A migrated, empty database. Tests within a file run one at a time, so emptying is safe. */
export async function makeTestDb(): Promise<Db> {
  const db = await sharedDb();
  await db.exec(`TRUNCATE ${TABLES.join(", ")} RESTART IDENTITY CASCADE`);
  return db;
}
