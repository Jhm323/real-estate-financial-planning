import { describe, expect, it } from "vitest";
import { monthlyHousingCost, upfrontCash } from "./monthlyCost";
import { makeProfile } from "./testProfile";

describe("monthlyHousingCost", () => {
  it("adds tax, insurance and HOA to principal and interest", () => {
    const cost = monthlyHousingCost(375_000, makeProfile(), 50);
    expect(cost.principalAndInterest).toBeCloseTo(1896.2, 1);
    expect(cost.propertyTax).toBeCloseTo(343.75, 2);
    expect(cost.insurance).toBe(150);
    expect(cost.hoa).toBe(50);
    expect(cost.pmi).toBe(0);
    expect(cost.total).toBeCloseTo(2439.95, 1);
  });

  it("charges PMI below 20% down", () => {
    const cost = monthlyHousingCost(400_000, makeProfile({ downPaymentPercent: 10 }));
    expect(cost.pmi).toBeCloseTo(150, 2);
  });
});

describe("upfrontCash", () => {
  it("is down payment plus closing costs", () => {
    expect(upfrontCash(400_000, makeProfile())).toBe(92_000);
  });
});
