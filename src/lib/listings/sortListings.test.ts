import { describe, expect, it } from "vitest";
import { listingFromSighting } from "./merge";
import type { ListingSighting } from "./types";
import { sortListings, type ListingView } from "./sortListings";

function view(overrides: Partial<ListingSighting>, extra: Partial<ListingView> = {}): ListingView {
  const listing = listingFromSighting({
    source: "redfin",
    sourceRef: "m",
    seenAt: "2026-11-01T00:00:00Z",
    address: "1 Elm St",
    ...overrides,
  });
  return { listing, verdict: { fits: true, reasons: [] }, mark: { favorite: false }, ...extra };
}

const addresses = (views: ListingView[]) => views.map((v) => v.listing.address);

const cheap = view({ address: "A St", price: 200_000, sqft: 2000, beds: 3, city: "Salisbury", state: "NC", zip: "28146", seenAt: "2026-11-01" });
const pricey = view({ address: "B St", price: 500_000, sqft: 2000, beds: 5, city: "Charlotte", state: "NC", zip: "28270", seenAt: "2026-11-10" });
const unpriced = view({ address: "C St", sqft: 1000, city: "Charleston", state: "SC", zip: "29455", seenAt: "2026-11-05" });
const all = [cheap, pricey, unpriced];

describe("sortListings", () => {
  it("sorts by price both ways with unpriced homes last", () => {
    expect(addresses(sortListings(all, "price-asc"))).toEqual(["A St", "B St", "C St"]);
    expect(addresses(sortListings(all, "price-desc"))).toEqual(["B St", "A St", "C St"]);
  });

  it("sorts newest first", () => {
    expect(addresses(sortListings(all, "newest"))).toEqual(["B St", "C St", "A St"]);
  });

  it("groups by state, then city, then zip", () => {
    expect(addresses(sortListings(all, "location"))).toEqual(["B St", "A St", "C St"]);
  });

  it("sorts by price per sq ft and size", () => {
    expect(addresses(sortListings(all, "ppsf-asc"))).toEqual(["A St", "B St", "C St"]);
    expect(addresses(sortListings(all, "sqft-desc"))).toEqual(["A St", "B St", "C St"]);
    expect(addresses(sortListings(all, "beds-desc"))).toEqual(["B St", "A St", "C St"]);
  });

  it("puts the biggest price drop first", () => {
    const dropped = view({ address: "D St", price: 400_000 });
    dropped.listing.priceHistory = [
      { price: 450_000, seenAt: "2026-11-01" },
      { price: 400_000, seenAt: "2026-11-08" },
    ];
    expect(addresses(sortListings([cheap, dropped], "price-drop"))).toEqual(["D St", "A St"]);
  });

  it("puts homes that fit first, cheapest first", () => {
    const misses = { ...cheap, verdict: { fits: false, reasons: ["Beds"] } };
    expect(addresses(sortListings([misses, pricey], "fits"))).toEqual(["B St", "A St"]);
  });

  it("doesn't mutate the input", () => {
    const input = [pricey, cheap];
    sortListings(input, "price-asc");
    expect(addresses(input)).toEqual(["B St", "A St"]);
  });
});
