import { describe, expect, it } from "vitest";
import { fillGaps, listingFromSighting, mergeSighting } from "./merge";
import type { ListingSighting } from "./types";

const zillow: ListingSighting = {
  source: "zillow",
  sourceRef: "msg-1",
  seenAt: "2026-11-01T00:00:00Z",
  address: "123 North Main Street",
  zip: "40202",
  price: 400_000,
  beds: 3,
  url: "https://zillow.example/123",
};

const redfinLater: ListingSighting = {
  source: "redfin",
  sourceRef: "msg-2",
  seenAt: "2026-11-10T00:00:00Z",
  address: "123 N Main St",
  zip: "40202",
  price: 385_000,
  baths: 2,
  url: "https://redfin.example/123",
};

describe("mergeSighting", () => {
  it("combines sources and fills in missing fields", () => {
    const merged = mergeSighting(listingFromSighting(zillow), redfinLater);
    expect(merged.sources).toEqual(["zillow", "redfin"]);
    expect(merged.urls).toHaveLength(2);
    expect(merged.beds).toBe(3);
    expect(merged.baths).toBe(2);
  });

  it("records a price drop from a newer sighting", () => {
    const merged = mergeSighting(listingFromSighting(zillow), redfinLater);
    expect(merged.price).toBe(385_000);
    expect(merged.priceHistory.map((change) => change.price)).toEqual([400_000, 385_000]);
    expect(merged.lastSeenAt).toBe(redfinLater.seenAt);
  });

  it("does not let an older sighting overwrite newer facts", () => {
    const merged = mergeSighting(listingFromSighting(redfinLater), zillow);
    expect(merged.price).toBe(385_000);
    expect(merged.beds).toBe(3);
    expect(merged.firstSeenAt).toBe(zillow.seenAt);
    expect(merged.priceHistory).toHaveLength(1);
  });

  it("updates status", () => {
    const pending = { ...redfinLater, status: "pending" as const };
    expect(mergeSighting(listingFromSighting(zillow), pending).status).toBe("pending");
  });
});

describe("fillGaps", () => {
  it("adds missing details without touching price or history", () => {
    const listing = listingFromSighting(zillow);
    const filled = fillGaps(listing, { ...zillow, price: 1, photoUrl: "https://img.example/1.jpg", baths: 2 });
    expect(filled.photoUrl).toBe("https://img.example/1.jpg");
    expect(filled.baths).toBe(2);
    expect(filled.price).toBe(400_000);
    expect(filled.priceHistory).toEqual(listing.priceHistory);
  });

  it("keeps a photo we already have", () => {
    const listing = { ...listingFromSighting(zillow), photoUrl: "https://img.example/old.jpg" };
    expect(fillGaps(listing, { ...zillow, photoUrl: "https://img.example/new.jpg" }).photoUrl).toBe(
      "https://img.example/old.jpg",
    );
  });
});
