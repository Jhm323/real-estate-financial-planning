import "server-only";
import { connection } from "next/server";
import { listBudgetItems, listIncomes } from "@/lib/db/budgetRepo";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { getBudgetSettings, getFinancialProfile, getSectionOrder } from "@/lib/db/settingsRepo";
import { summarizeBudget } from "./summary";

export async function getFinancesData() {
  await connection();
  await requireUser();
  const db = getDb();
  const [incomes, items, settings, profile, sectionOrder] = await Promise.all([
    listIncomes(db),
    listBudgetItems(db),
    getBudgetSettings(db),
    getFinancialProfile(db),
    getSectionOrder(db),
  ]);

  return {
    incomes,
    items,
    settings,
    profile,
    sectionOrder,
    summary: summarizeBudget(incomes, items, settings),
  };
}

export type FinancesData = Awaited<ReturnType<typeof getFinancesData>>;
