import type { BudgetItem, FrequencyUnit } from "./types";

const PERIODS_PER_YEAR: Record<FrequencyUnit, number> = {
  week: 52,
  month: 12,
  year: 1,
};

/** Spreads a periodic amount evenly across months, e.g. $325/yr → $27.08/mo. */
export function toMonthly(amount: number, everyCount: number, everyUnit: FrequencyUnit): number {
  if (everyCount <= 0) return 0;
  const timesPerYear = PERIODS_PER_YEAR[everyUnit] / everyCount;
  return (amount * timesPerYear) / 12;
}

export const monthlyAmount = (item: BudgetItem) =>
  toMonthly(item.amount, item.everyCount, item.everyUnit);

export function describeFrequency(everyCount: number, everyUnit: FrequencyUnit): string {
  if (everyCount === 1) return { week: "weekly", month: "monthly", year: "yearly" }[everyUnit];
  return `every ${everyCount} ${everyUnit}s`;
}
