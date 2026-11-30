import { describe, expect, it } from "vitest";
import { findEdits, listEdits, saveEdits } from "./listingEditsRepo";
import { findListing, recordSighting } from "./listingsRepo";
import { makeTestDb } from "./testDb";

const sighting = {
  source: "redfin" as const,
  sourceRef: "m1",
  seenAt: "2026-11-01T00:00:00Z",
  address: "1 Elm St",
  zip: "28146",
  price: 300_000,
  photoUrl: "https://broken.example/photo.jpg",
};

const KEY = "1 elm st 28146";

async function dbWithListing() {
  const db = await makeTestDb();
  await recordSighting(db, sighting);
  return db;
}

describe("listingEditsRepo", () => {
  it("saves edits and reads them back", async () => {
    const db = await dbWithListing();
    await saveEdits(db, KEY, { photoUrl: "https://good.example/p.jpg", beds: 4 });
    expect(await findEdits(db, KEY)).toEqual({ photoUrl: "https://good.example/p.jpg", beds: 4 });
    expect((await listEdits(db)).get(KEY)).toEqual({ photoUrl: "https://good.example/p.jpg", beds: 4 });
  });

  it("keeps edits through a later sync without changing synced data", async () => {
    const db = await dbWithListing();
    await saveEdits(db, KEY, { photoUrl: "https://good.example/p.jpg" });
    await recordSighting(db, { ...sighting, sourceRef: "m2", seenAt: "2026-11-05T00:00:00Z", price: 290_000 });
    expect(await findEdits(db, KEY)).toEqual({ photoUrl: "https://good.example/p.jpg" });
    expect((await findListing(db, KEY))?.photoUrl).toBe("https://broken.example/photo.jpg");
  });

  it("clears the row when every field is blank", async () => {
    const db = await dbWithListing();
    await saveEdits(db, KEY, { beds: 4 });
    await saveEdits(db, KEY, {});
    expect(await findEdits(db, KEY)).toBeUndefined();
  });

  it("refuses edits for a listing that doesn't exist", async () => {
    const db = await makeTestDb();
    await expect(saveEdits(db, "nope 00000", { beds: 2 })).rejects.toThrow("no longer exists");
  });
});
