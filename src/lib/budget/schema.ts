import { z } from "zod";
import { BUCKETS, BUDGET_GROUPS, FREQUENCY_UNITS } from "./types";
import type { BudgetItem, BudgetSettings, IncomeSource } from "./types";

export type IncomeInput = Omit<IncomeSource, "id">;
export type BudgetItemInput = Omit<BudgetItem, "id">;

const money = z.coerce.number().finite().min(0);
const name = z.string().trim().min(1, "Name is required").max(120);
const notes = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((value) => value || undefined);

export const incomeInputSchema = z.object({
  name,
  projectedMonthly: money,
  actualMonthly: money,
  notes,
}) satisfies z.ZodType<IncomeInput>;

export const budgetItemInputSchema = z.object({
  group: z.enum(BUDGET_GROUPS),
  name,
  amount: money,
  everyCount: z.coerce.number().int().min(1).max(104),
  everyUnit: z.enum(FREQUENCY_UNITS),
  bucket: z.enum(BUCKETS),
  isHousing: z.coerce.boolean(),
  notes,
}) satisfies z.ZodType<BudgetItemInput>;

export const budgetSettingsSchema = z.object({
  emergencyFundMonths: z.coerce.number().min(0).max(36),
  savingsTargetPercent: z.coerce.number().min(0).max(100),
}) satisfies z.ZodType<BudgetSettings>;

export const DEFAULT_BUDGET_SETTINGS: BudgetSettings = {
  emergencyFundMonths: 6,
  savingsTargetPercent: 20,
};
