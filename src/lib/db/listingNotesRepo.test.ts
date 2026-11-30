import { describe, expect, it } from "vitest";
import { listMarks, saveNote, setDeleted, setFavorite } from "./listingNotesRepo";
import { recordSighting } from "./listingsRepo";
import { makeTestDb } from "./testDb";

const sighting = {
  source: "redfin" as const,
  sourceRef: "m1",
  seenAt: "2026-11-01T00:00:00Z",
  address: "1 Elm St",
  zip: "28146",
  price: 300_000,
};

async function dbWithListing() {
  const db = await makeTestDb();
  await recordSighting(db, sighting);
  return db;
}

const KEY = "1 elm st 28146";

describe("listingNotesRepo", () => {
  it("hearts and un-hearts a listing", async () => {
    const db = await dbWithListing();
    await setFavorite(db, KEY, true);
    expect((await listMarks(db)).get(KEY)).toEqual({ favorite: true, note: undefined });
    await setFavorite(db, KEY, false);
    expect((await listMarks(db)).get(KEY)?.favorite).toBe(false);
  });

  it("saves, trims and clears a note without touching the heart", async () => {
    const db = await dbWithListing();
    await setFavorite(db, KEY, true);
    await saveNote(db, KEY, "  Big yard, busy road  ");
    expect((await listMarks(db)).get(KEY)).toEqual({ favorite: true, note: "Big yard, busy road" });
    await saveNote(db, KEY, "   ");
    expect((await listMarks(db)).get(KEY)).toEqual({ favorite: true, note: undefined });
  });

  it("survives a re-sync of the same listing", async () => {
    const db = await dbWithListing();
    await saveNote(db, KEY, "Loved the kitchen");
    await recordSighting(db, { ...sighting, sourceRef: "m2", seenAt: "2026-11-05T00:00:00Z", price: 290_000 });
    expect((await listMarks(db)).get(KEY)?.note).toBe("Loved the kitchen");
  });

  it("rejects unknown listings and overly long notes", async () => {
    const db = await dbWithListing();
    await expect(setFavorite(db, "nope", true)).rejects.toThrow("no longer exists");
    await expect(saveNote(db, KEY, "x".repeat(2001))).rejects.toThrow();
  });

  it("deletes and restores a listing without touching its heart or note", async () => {
    const db = await dbWithListing();
    await saveNote(db, KEY, "Too close to the highway");
    await setDeleted(db, KEY, true);
    const deleted = (await listMarks(db)).get(KEY);
    expect(deleted?.deletedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(deleted?.note).toBe("Too close to the highway");

    await setDeleted(db, KEY, false);
    expect((await listMarks(db)).get(KEY)?.deletedAt).toBeUndefined();
  });

  it("keeps a deleted listing deleted when a new email mentions it", async () => {
    const db = await dbWithListing();
    await setDeleted(db, KEY, true);
    await recordSighting(db, { ...sighting, sourceRef: "m2", price: 280_000 });
    expect((await listMarks(db)).get(KEY)?.deletedAt).toBeDefined();
  });
});
