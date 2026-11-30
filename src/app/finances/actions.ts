"use server";

import { refresh } from "next/cache";
import { budgetItemInputSchema, budgetSettingsSchema, incomeInputSchema } from "@/lib/budget/schema";
import {
  addBudgetItem,
  addIncome,
  deleteBudgetItem,
  deleteIncome,
  updateBudgetItem,
  updateIncome,
} from "@/lib/db/budgetRepo";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { saveBudgetSettings, saveFinancialProfile, saveSectionOrder } from "@/lib/db/settingsRepo";
import { normalizeSectionOrder, type SortableSectionKey } from "@/lib/layout/financeSections";
import { financialProfileSchema } from "@/lib/finance/schema";
import { formDataToObject, hasId, readId } from "@/lib/forms/formData";

// Local, single-household app with no login. Don't expose it to the internet as-is.

export async function saveIncomeAction(formData: FormData) {
  await requireUser();
  const input = incomeInputSchema.parse(formDataToObject(formData));
  if (hasId(formData)) await updateIncome(getDb(), readId(formData), input);
  else await addIncome(getDb(), input);
  refresh();
}

export async function deleteIncomeAction(formData: FormData) {
  await requireUser();
  await deleteIncome(getDb(), readId(formData));
  refresh();
}

export async function saveBudgetItemAction(formData: FormData) {
  await requireUser();
  const input = budgetItemInputSchema.parse(formDataToObject(formData));
  if (hasId(formData)) await updateBudgetItem(getDb(), readId(formData), input);
  else await addBudgetItem(getDb(), input);
  refresh();
}

export async function deleteBudgetItemAction(formData: FormData) {
  await requireUser();
  await deleteBudgetItem(getDb(), readId(formData));
  refresh();
}

export async function saveMortgageAssumptionsAction(formData: FormData) {
  await requireUser();
  await saveFinancialProfile(getDb(), financialProfileSchema.parse(formDataToObject(formData)));
  refresh();
}

export async function saveBudgetSettingsAction(formData: FormData) {
  await requireUser();
  await saveBudgetSettings(getDb(), budgetSettingsSchema.parse(formDataToObject(formData)));
  refresh();
}

/**
 * Called from the drag-and-drop UI with the new order. No refresh: the page has
 * already reordered itself. Input is untrusted, so it's normalized first.
 */
export async function saveSectionOrderAction(order: unknown): Promise<SortableSectionKey[]> {
  await requireUser();
  return saveSectionOrder(getDb(), normalizeSectionOrder(order));
}
