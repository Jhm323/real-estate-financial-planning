import { describe, expect, it } from "vitest";
import { applyEdits, compactEdits, hasEdits, listingEditsSchema } from "./listingEdits";
import type { Listing } from "./types";

const listing: Listing = {
  addressKey: "1 elm st 28146",
  address: "1 Elm St",
  price: 300_000,
  beds: 3,
  status: "active",
  urls: ["https://www.redfin.com/a", "https://example.com/b"],
  photoUrl: "https://broken.example/photo.jpg",
  sources: ["redfin"],
  priceHistory: [],
  firstSeenAt: "2026-11-01T00:00:00Z",
  lastSeenAt: "2026-11-01T00:00:00Z",
};

describe("listingEditsSchema", () => {
  it("treats blank fields as no edit", () => {
    const edits = listingEditsSchema.parse({ photoUrl: "", price: "", beds: "4" });
    expect(compactEdits(edits)).toEqual({ beds: 4 });
  });

  it("rejects non-https photos and junk numbers", () => {
    const result = listingEditsSchema.safeParse({ photoUrl: "http://x.com/a.jpg", baths: "-1" });
    expect(result.success).toBe(false);
  });
});

describe("applyEdits", () => {
  it("overrides only the edited fields", () => {
    const edited = applyEdits(listing, { photoUrl: "https://good.example/p.jpg", beds: 4 });
    expect(edited.photoUrl).toBe("https://good.example/p.jpg");
    expect(edited.beds).toBe(4);
    expect(edited.price).toBe(300_000);
  });

  it("puts an edited link first without duplicating it", () => {
    expect(applyEdits(listing, { url: "https://example.com/b" }).urls).toEqual([
      "https://example.com/b",
      "https://www.redfin.com/a",
    ]);
  });

  it("returns the listing untouched without edits", () => {
    expect(applyEdits(listing, undefined)).toBe(listing);
    expect(hasEdits({ price: undefined })).toBe(false);
  });
});
