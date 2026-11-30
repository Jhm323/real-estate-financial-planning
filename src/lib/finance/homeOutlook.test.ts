import { describe, expect, it } from "vitest";
import type { BudgetSummary } from "@/lib/budget/summary";
import { homeOutlook } from "./homeOutlook";
import { monthlyHousingCost } from "./monthlyCost";
import { makeProfile } from "./testProfile";

const budget: BudgetSummary = {
  projectedIncome: 10_000,
  actualIncome: 10_000,
  incomeDifference: 0,
  monthlyCost: 4_000,
  projectedBalance: 6_000,
  actualBalance: 6_000,
  emergencyFundTarget: 24_000,
  currentHousing: 2_000,
  housingCeiling: 6_000,
  buckets: [],
};

describe("homeOutlook", () => {
  const profile = makeProfile({ annualIncome: 180_000, cashAvailable: 100_000 });
  const outlook = homeOutlook(400_000, 50, profile, budget);
  const payment = monthlyHousingCost(400_000, profile, 50).total;

  it("swaps current housing for the new payment", () => {
    expect(outlook.payment.total).toBeCloseTo(payment, 6);
    expect(outlook.monthlyLeftOver).toBeCloseTo(6_000 + 2_000 - payment, 6);
    expect(outlook.monthlyChange).toBeCloseTo(2_000 - payment, 6);
    expect(outlook.savingsRatePercent).toBeCloseTo(((8_000 - payment) / 10_000) * 100, 6);
  });

  it("works out cash to close and what's left", () => {
    // 20% down + 3% closing on $400k.
    expect(outlook.cashToClose).toBe(92_000);
    expect(outlook.cashLeftAfterClosing).toBe(8_000);
  });

  it("checks lender limits and the budget ceiling", () => {
    expect(outlook.lenderMaxPayment).toBe(4_200);
    expect(outlook.withinLenderLimits).toBe(true);
    expect(outlook.withinBudgetCeiling).toBe(true);

    const pricey = homeOutlook(900_000, 0, profile, budget);
    expect(pricey.withinLenderLimits).toBe(false);
    expect(pricey.cashLeftAfterClosing).toBeLessThan(0);
  });

  it("judges lender limits on the payment alone, not cash", () => {
    const noCash = homeOutlook(72_000, 0, makeProfile({ annualIncome: 180_000, cashAvailable: 0 }), budget);
    expect(noCash.withinLenderLimits).toBe(true);
    expect(noCash.hasCashEntered).toBe(false);
  });

  it("handles a budget with no income", () => {
    expect(homeOutlook(300_000, 0, profile, { ...budget, actualIncome: 0 }).savingsRatePercent).toBe(0);
  });
});
