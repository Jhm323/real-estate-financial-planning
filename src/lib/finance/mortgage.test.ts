import { describe, expect, it } from "vitest";
import { monthlyPrincipalAndInterest } from "./mortgage";

describe("monthlyPrincipalAndInterest", () => {
  it("matches the standard amortization formula", () => {
    // $300k at 6% for 30 years is a well-known $1,798.65/month.
    expect(monthlyPrincipalAndInterest(300_000, 6, 30)).toBeCloseTo(1798.65, 2);
  });

  it("divides evenly when the rate is zero", () => {
    expect(monthlyPrincipalAndInterest(120_000, 0, 10)).toBe(1000);
  });

  it("returns zero for no loan", () => {
    expect(monthlyPrincipalAndInterest(0, 6, 30)).toBe(0);
  });
});
