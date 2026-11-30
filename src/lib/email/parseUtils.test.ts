import { describe, expect, it } from "vitest";
import { parseAddressLine, parseNumber, redfinHomeUrl } from "./parseUtils";

describe("parseNumber", () => {
  it("strips currency and commas", () => {
    expect(parseNumber("$1,234,500")).toBe(1_234_500);
    expect(parseNumber("2.5")).toBe(2.5);
  });

  it("returns undefined for missing or garbled input", () => {
    expect(parseNumber(undefined)).toBeUndefined();
    expect(parseNumber("—")).toBeUndefined();
  });
});

describe("parseAddressLine", () => {
  it("splits street, city, state and zip", () => {
    expect(parseAddressLine("12 Oak Hollow Dr, Mount Pleasant, NC 28124")).toEqual({
      address: "12 Oak Hollow Dr",
      city: "Mount Pleasant",
      state: "NC",
      zip: "28124",
    });
  });

  it("rejects lines that aren't addresses", () => {
    expect(parseAddressLine("3 Beds, 2 Baths, 1647 Sq. Ft.")).toBeUndefined();
  });
});

describe("redfinHomeUrl", () => {
  it("builds the canonical listing URL", () => {
    const parts = { address: "12 E Oak St", city: "Salisbury", state: "NC", zip: "28146" };
    expect(redfinHomeUrl(parts, "999")).toBe(
      "https://www.redfin.com/NC/Salisbury/12-E-Oak-St-28146/home/999",
    );
  });
});
