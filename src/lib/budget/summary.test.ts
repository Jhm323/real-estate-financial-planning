import { describe, expect, it } from "vitest";
import { summarizeBudget } from "./summary";
import type { BudgetItem, IncomeSource } from "./types";

const incomes: IncomeSource[] = [
  { id: 1, name: "Partner A", projectedMonthly: 5000, actualMonthly: 4500 },
  { id: 2, name: "Partner B", projectedMonthly: 4000, actualMonthly: 4000 },
];

let nextId = 1;
const item = (overrides: Partial<BudgetItem>): BudgetItem => ({
  id: nextId++,
  group: "bills",
  name: "Item",
  amount: 0,
  everyCount: 1,
  everyUnit: "month",
  bucket: "needs",
  isHousing: false,
  ...overrides,
});

const items: BudgetItem[] = [
  item({ name: "Rent", amount: 1500, isHousing: true }),
  item({ name: "Other bills", amount: 500 }),
  item({ group: "spending", name: "Groceries", amount: 800 }),
  item({ group: "spending", name: "Dining", amount: 400, bucket: "wants" }),
  item({ group: "deductions", name: "Medical", amount: 100 }),
];

const settings = { emergencyFundMonths: 6, savingsTargetPercent: 20 };

describe("summarizeBudget", () => {
  const summary = summarizeBudget(incomes, items, settings);

  it("adds up income, cost and balance", () => {
    expect(summary.projectedIncome).toBe(9_000);
    expect(summary.actualIncome).toBe(8_500);
    expect(summary.incomeDifference).toBe(-500);
    expect(summary.monthlyCost).toBe(3_200);
    expect(summary.actualBalance).toBe(5_300);
    expect(summary.emergencyFundTarget).toBe(19_200);
  });

  it("leaves payroll deductions out of cost", () => {
    expect(summary.monthlyCost).toBe(1500 + 500 + 800 + 400);
  });

  it("finds room for a house payment after the savings target", () => {
    // 8,500 income − 1,700 savings − 1,700 non-housing costs.
    expect(summary.currentHousing).toBe(1500);
    expect(summary.housingCeiling).toBe(5_100);
  });

  it("splits spending into 50/30/20 buckets, counting leftover as savings", () => {
    const [needs, wants, savings] = summary.buckets;
    expect(needs.amount).toBe(2_800);
    expect(wants.amount).toBe(400);
    expect(savings.amount).toBe(5_300);
    expect(needs.percent + wants.percent + savings.percent).toBeCloseTo(100, 5);
  });

  it("handles an empty budget", () => {
    const empty = summarizeBudget([], [], settings);
    expect(empty.monthlyCost).toBe(0);
    expect(empty.buckets.every((share) => share.percent === 0)).toBe(true);
  });
});
