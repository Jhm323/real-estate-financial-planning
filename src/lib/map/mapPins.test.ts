import { describe, expect, it } from "vitest";
import { listingFromSighting } from "@/lib/listings/merge";
import type { ListingView } from "@/lib/listings/sortListings";
import { mapPins, pinBounds } from "./mapPins";

const view = (address: string, extra: Partial<ListingView>): ListingView => ({
  listing: listingFromSighting({ source: "redfin", sourceRef: "m", seenAt: "2026-11-01", address, zip: "28146", price: 300_000 }),
  verdict: { fits: true, reasons: [] },
  mark: { favorite: false },
  ...extra,
});

describe("mapPins", () => {
  const views = [
    view("1 Oak St", { location: { lat: 35.6, lng: -80.4 }, mark: { favorite: true } }),
    view("2 Elm St", { location: { lat: 35.2, lng: -80.8 }, verdict: { fits: false, reasons: ["x"] } }),
    view("3 Pine St", {}),
  ];
  const pins = mapPins(views);

  it("skips listings without coordinates", () => {
    expect(pins.map((pin) => pin.address)).toEqual(["1 Oak St", "2 Elm St"]);
  });

  it("colors hearted first, then fit", () => {
    expect(pins.map((pin) => pin.tone)).toEqual(["hearted", "misses"]);
  });

  it("links to the card and the financial outlook", () => {
    expect(pins[0].cardHref).toBe("#listing-1-oak-st-28146");
    expect(pins[0].outlookHref).toBe("/finances?home=1+oak+st+28146");
  });

  it("bounds every pin", () => {
    expect(pinBounds(pins)).toEqual([
      [-80.8, 35.2],
      [-80.4, 35.6],
    ]);
    expect(pinBounds([])).toBeUndefined();
  });
});
