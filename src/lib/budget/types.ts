export const BUDGET_GROUPS = ["bills", "spending", "deductions"] as const;
/** bills: fixed; spending: variable; deductions: already taken out of net pay. */
export type BudgetGroup = (typeof BUDGET_GROUPS)[number];

export const BUCKETS = ["needs", "wants", "savings"] as const;
/** The 50/30/20 bucket an item counts toward. */
export type Bucket = (typeof BUCKETS)[number];

export const FREQUENCY_UNITS = ["week", "month", "year"] as const;
export type FrequencyUnit = (typeof FREQUENCY_UNITS)[number];

export interface IncomeSource {
  id: number;
  name: string;
  projectedMonthly: number;
  actualMonthly: number;
  notes?: string;
}

export interface BudgetItem {
  id: number;
  group: BudgetGroup;
  name: string;
  /** Amount per billing period, e.g. $325 once a year. */
  amount: number;
  everyCount: number;
  everyUnit: FrequencyUnit;
  bucket: Bucket;
  /** Marks rent/mortgage so we can see what's left for a new house payment. */
  isHousing: boolean;
  notes?: string;
}

export interface BudgetSettings {
  emergencyFundMonths: number;
  /** Share of net income we want left over after a new house payment. */
  savingsTargetPercent: number;
}
