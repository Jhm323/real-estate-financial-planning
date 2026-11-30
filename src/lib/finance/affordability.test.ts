import { describe, expect, it } from "vitest";
import {
  isAffordable,
  maxAffordablePrice,
  maxMonthlyHousingPayment,
} from "./affordability";
import { monthlyHousingCost } from "./monthlyCost";
import { makeProfile } from "./testProfile";

describe("maxMonthlyHousingPayment", () => {
  it("uses the housing ratio when debts are low", () => {
    expect(maxMonthlyHousingPayment(makeProfile())).toBe(3500);
  });

  it("uses the debt ratio when debts are high", () => {
    expect(maxMonthlyHousingPayment(makeProfile({ monthlyDebts: 1000 }))).toBe(3500);
    expect(maxMonthlyHousingPayment(makeProfile({ monthlyDebts: 1500 }))).toBe(3000);
  });

  it("never goes negative", () => {
    expect(maxMonthlyHousingPayment(makeProfile({ monthlyDebts: 10_000 }))).toBe(0);
  });
});

describe("maxAffordablePrice", () => {
  it("lands right at the payment limit", () => {
    const profile = makeProfile();
    const price = maxAffordablePrice(profile);
    expect(isAffordable(price, profile)).toBe(true);
    expect(isAffordable(price + 100, profile)).toBe(false);
    expect(monthlyHousingCost(price, profile).total).toBeLessThanOrEqual(3500);
  });

  it("is capped by available cash", () => {
    const profile = makeProfile({ cashAvailable: 46_000 });
    expect(maxAffordablePrice(profile)).toBe(200_000);
  });

  it("drops when the listing has an HOA", () => {
    const profile = makeProfile();
    expect(maxAffordablePrice(profile, 400)).toBeLessThan(maxAffordablePrice(profile));
  });

  it("is zero with no income", () => {
    expect(maxAffordablePrice(makeProfile({ annualIncome: 0 }))).toBe(0);
  });
});
