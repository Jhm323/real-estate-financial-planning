import { monthlyAmount } from "./frequency";
import { BUCKETS, type Bucket, type BudgetItem, type BudgetSettings, type IncomeSource } from "./types";

export interface BucketShare {
  bucket: Bucket;
  amount: number;
  /** Share of actual net income, 0–100. */
  percent: number;
}

export interface BudgetSummary {
  projectedIncome: number;
  actualIncome: number;
  /** Actual minus projected income. */
  incomeDifference: number;
  monthlyCost: number;
  projectedBalance: number;
  actualBalance: number;
  emergencyFundTarget: number;
  currentHousing: number;
  /** Highest house payment that still leaves the savings target untouched. */
  housingCeiling: number;
  buckets: BucketShare[];
}

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const percentOf = (part: number, whole: number) => (whole > 0 ? (part / whole) * 100 : 0);

/** Deductions are already out of net pay, so they never count as spending. */
export const countsTowardCost = (item: BudgetItem) => item.group !== "deductions";

function bucketShares(items: BudgetItem[], income: number, leftover: number): BucketShare[] {
  return BUCKETS.map((bucket) => {
    const spent = sum(items.filter((item) => item.bucket === bucket).map(monthlyAmount));
    // Whatever isn't spent is effectively saved.
    const amount = bucket === "savings" ? spent + Math.max(0, leftover) : spent;
    return { bucket, amount, percent: percentOf(amount, income) };
  });
}

export function summarizeBudget(
  incomes: IncomeSource[],
  items: BudgetItem[],
  settings: BudgetSettings,
): BudgetSummary {
  const costItems = items.filter(countsTowardCost);
  const projectedIncome = sum(incomes.map((income) => income.projectedMonthly));
  const actualIncome = sum(incomes.map((income) => income.actualMonthly));
  const monthlyCost = sum(costItems.map(monthlyAmount));
  const currentHousing = sum(costItems.filter((item) => item.isHousing).map(monthlyAmount));
  const actualBalance = actualIncome - monthlyCost;

  const savingsTarget = (actualIncome * settings.savingsTargetPercent) / 100;
  const housingCeiling = Math.max(0, actualIncome - savingsTarget - (monthlyCost - currentHousing));

  return {
    projectedIncome,
    actualIncome,
    incomeDifference: actualIncome - projectedIncome,
    monthlyCost,
    projectedBalance: projectedIncome - monthlyCost,
    actualBalance,
    emergencyFundTarget: monthlyCost * settings.emergencyFundMonths,
    currentHousing,
    housingCeiling,
    buckets: bucketShares(costItems, actualIncome, actualBalance),
  };
}
