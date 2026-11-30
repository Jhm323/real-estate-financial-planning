import { describe, expect, it } from "vitest";
import type { ListingSighting } from "@/lib/listings/types";
import { listListings, recordSighting } from "./listingsRepo";
import { makeTestDb } from "./testDb";

const sighting: ListingSighting = {
  source: "zillow",
  sourceRef: "msg-1",
  seenAt: "2026-11-01T00:00:00Z",
  address: "123 Main Street",
  zip: "40202",
  price: 400_000,
  url: "https://zillow.example/123",
};

describe("recordSighting", () => {
  it("creates, merges and ignores repeats", async () => {
    const db = await makeTestDb();
    expect(await recordSighting(db, sighting)).toBe("created");
    expect(await recordSighting(db, sighting)).toBe("duplicate");
    expect(
      (await recordSighting(db, {
        ...sighting,
        source: "redfin",
        sourceRef: "msg-2",
        seenAt: "2026-11-05T00:00:00Z",
        address: "123 Main St",
        price: 390_000,
      })),
    ).toBe("updated");

    const [listing] = await listListings(db);
    expect(await listListings(db)).toHaveLength(1);
    expect(listing.sources).toEqual(["zillow", "redfin"]);
    expect(listing.price).toBe(390_000);
    expect(listing.priceHistory).toHaveLength(2);
  });
});

describe("recordSighting on a repeat email", () => {
  it("backfills a photo the first pass didn't have", async () => {
    const db = await makeTestDb();
    await recordSighting(db, sighting);
    expect(await recordSighting(db, { ...sighting, photoUrl: "https://img.example/1.jpg" })).toBe("duplicate");

    const [listing] = await listListings(db);
    expect(listing.photoUrl).toBe("https://img.example/1.jpg");
    expect(listing.priceHistory).toHaveLength(1);
  });
});
