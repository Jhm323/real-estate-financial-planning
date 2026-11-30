import { describe, expect, it } from "vitest";
import { fieldErrors, manualListingSchema, toSighting } from "./manualListing";

const form = {
  url: "https://www.redfin.com/NC/Salisbury/3130-Faith-Rd-28146/home/1",
  source: "redfin",
  address: "3130 Faith Rd",
  city: "Salisbury",
  state: "nc",
  zip: "28146",
  price: "239000",
  beds: "3",
  baths: "",
  sqft: "",
  hoaMonthly: "",
  photoUrl: "",
};

describe("manualListingSchema", () => {
  it("accepts a form with blanks for optional numbers", () => {
    const parsed = manualListingSchema.parse(form);
    expect(parsed).toMatchObject({ state: "NC", price: 239_000, beds: 3 });
    expect(parsed.baths).toBeUndefined();
    expect(parsed.photoUrl).toBeUndefined();
  });

  it("explains each bad field", () => {
    const result = manualListingSchema.safeParse({ ...form, zip: "281", state: "North Carolina", photoUrl: "http://x.com/a.jpg" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(fieldErrors(result.error)).toEqual({
      state: "Use the two-letter state code",
      zip: "Enter the 5-digit zip",
      photoUrl: "Photo links must start with https://",
    });
  });

  it("treats an unknown source as manual", () => {
    expect(manualListingSchema.parse({ ...form, source: "evil" }).source).toBe("manual");
  });
});

describe("toSighting", () => {
  it("stamps a unique source ref and time", () => {
    const input = manualListingSchema.parse(form);
    const now = new Date("2026-11-21T12:00:00Z");
    const a = toSighting(input, now);
    const b = toSighting(input, now);
    expect(a.seenAt).toBe("2026-11-21T12:00:00.000Z");
    expect(a.sourceRef).toMatch(/^manual:/);
    expect(a.sourceRef).not.toBe(b.sourceRef);
  });
});
