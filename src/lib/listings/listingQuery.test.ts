import { describe, expect, it } from "vitest";
import { listingFromSighting } from "./merge";
import { cityOptions, filterListings, inTab, parseListingQuery } from "./listingQuery";
import type { ListingView } from "./sortListings";

const view = (address: string, city: string, favorite: boolean): ListingView => ({
  listing: listingFromSighting({ source: "redfin", sourceRef: "m", seenAt: "2026-11-01", address, city }),
  verdict: { fits: true, reasons: [] },
  mark: { favorite },
});

const views = [view("1 A St", "Salisbury", true), view("2 B St", "Charlotte", false), view("3 C St", "salisbury", false)];

describe("parseListingQuery", () => {
  it("reads sort, city and hearted", () => {
    expect(parseListingQuery({ sort: "price-asc", city: "Salisbury", hearted: "1" })).toEqual({
      sort: "price-asc",
      city: "salisbury",
      heartedOnly: true,
      showMap: true,
    });
  });

  it("falls back to defaults for junk", () => {
    expect(parseListingQuery({ sort: "bogus", city: "", hearted: "yes" })).toEqual({
      sort: "newest",
      city: undefined,
      heartedOnly: false,
      showMap: true,
    });
  });
});

describe("filterListings", () => {
  it("filters by city, case-insensitively", () => {
    expect(filterListings(views, { sort: "newest", city: "salisbury", heartedOnly: false, showMap: true })).toHaveLength(2);
  });

  it("filters to hearted homes", () => {
    const hearted = filterListings(views, { sort: "newest", heartedOnly: true, showMap: true });
    expect(hearted.map((v) => v.listing.address)).toEqual(["1 A St"]);
  });
});

describe("cityOptions", () => {
  it("dedupes case-insensitively and sorts", () => {
    expect(cityOptions(views)).toEqual(["Charlotte", "Salisbury"]);
  });
});

describe("deleted tab", () => {
  const deleted: ListingView = { ...view("4 D St", "Charlotte", false), mark: { favorite: false, deletedAt: "2026-11-30T00:00:00Z" } };
  const all = [...views, deleted];

  it("reads ?view=deleted and ignores junk", () => {
    expect(parseListingQuery({ view: "deleted" }).showDeleted).toBe(true);
    expect(parseListingQuery({ view: "trash" }).showDeleted).toBeUndefined();
  });

  it("splits listings between the main list and Deleted", () => {
    expect(inTab(all, { sort: "newest", heartedOnly: false, showMap: true })).toHaveLength(3);
    expect(inTab(all, { sort: "newest", heartedOnly: false, showMap: true, showDeleted: true })).toEqual([deleted]);
  });
});
