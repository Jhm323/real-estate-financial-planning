import type { Db } from "@/lib/db/sql";
import { z } from "zod";
import { addBudgetItem, addIncome, listBudgetItems, listIncomes } from "@/lib/db/budgetRepo";
import { saveBudgetSettings } from "@/lib/db/settingsRepo";
import { budgetItemInputSchema, budgetSettingsSchema, incomeInputSchema } from "./schema";

export const budgetImportSchema = z.object({
  incomes: z.array(incomeInputSchema),
  items: z.array(budgetItemInputSchema),
  settings: budgetSettingsSchema.optional(),
});

export type BudgetImport = z.infer<typeof budgetImportSchema>;

async function clearBudget(db: Db) {
  await db.query("DELETE FROM income_sources");
  await db.query("DELETE FROM budget_items");
}

const hasBudget = async (db: Db) =>
  (await listIncomes(db)).length > 0 || (await listBudgetItems(db)).length > 0;

/** Loads a whole budget in one transaction. Refuses to overwrite unless `replace` is set. */
export async function importBudget(db: Db, data: unknown, { replace = false } = {}) {
  const budget = budgetImportSchema.parse(data);

  await db.transaction(async (tx) => {
    if (await hasBudget(tx)) {
      if (!replace) throw new Error("A budget already exists. Re-run with --replace to overwrite it.");
      await clearBudget(tx);
    }
    for (const income of budget.incomes) await addIncome(tx, income);
    for (const item of budget.items) await addBudgetItem(tx, item);
    if (budget.settings) await saveBudgetSettings(tx, budget.settings);
  });

  return { incomes: budget.incomes.length, items: budget.items.length };
}
