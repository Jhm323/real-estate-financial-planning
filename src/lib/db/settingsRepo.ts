import { z } from "zod";
import { DEFAULT_FINANCIAL_PROFILE, financialProfileSchema } from "@/lib/finance/schema";
import type { FinancialProfile } from "@/lib/finance/types";
import { budgetSettingsSchema, DEFAULT_BUDGET_SETTINGS } from "@/lib/budget/schema";
import type { BudgetSettings } from "@/lib/budget/types";
import {
  DEFAULT_SECTION_ORDER,
  normalizeSectionOrder,
  type SortableSectionKey,
} from "@/lib/layout/financeSections";
import { searchCriteriaSchema, type SearchCriteria } from "@/lib/listings/criteria";
import { json, type Db } from "./sql";

const FINANCIAL_PROFILE_KEY = "financialProfile";
const SEARCH_CRITERIA_KEY = "searchCriteria";
const BUDGET_SETTINGS_KEY = "budgetSettings";
const SECTION_ORDER_KEY = "financeSectionOrder";

async function readSetting<T>(db: Db, key: string, schema: z.ZodType<T>, fallback: T): Promise<T> {
  const [row] = await db.query<{ value: unknown }>("SELECT value FROM settings WHERE key = $1", [key]);
  if (!row) return fallback;

  const parsed = schema.safeParse(row.value);
  if (!parsed.success) {
    throw new Error(`Stored setting "${key}" is invalid: ${parsed.error.message}`);
  }
  return parsed.data;
}

async function writeSetting<T>(db: Db, key: string, schema: z.ZodType<T>, value: T): Promise<T> {
  const valid = schema.parse(value);
  await db.query(
    "INSERT INTO settings (key, value) VALUES ($1, $2::text::jsonb) ON CONFLICT (key) DO UPDATE SET value = excluded.value",
    [key, json(valid)],
  );
  return valid;
}

export const getFinancialProfile = (db: Db) =>
  readSetting(db, FINANCIAL_PROFILE_KEY, financialProfileSchema, DEFAULT_FINANCIAL_PROFILE);

export const saveFinancialProfile = (db: Db, profile: FinancialProfile) =>
  writeSetting(db, FINANCIAL_PROFILE_KEY, financialProfileSchema, profile);

export const getSearchCriteria = (db: Db) =>
  readSetting(db, SEARCH_CRITERIA_KEY, searchCriteriaSchema, searchCriteriaSchema.parse({}));

export const saveSearchCriteria = (db: Db, criteria: SearchCriteria) =>
  writeSetting(db, SEARCH_CRITERIA_KEY, searchCriteriaSchema, criteria);

export const getBudgetSettings = (db: Db) =>
  readSetting(db, BUDGET_SETTINGS_KEY, budgetSettingsSchema, DEFAULT_BUDGET_SETTINGS);

export const saveBudgetSettings = (db: Db, settings: BudgetSettings) =>
  writeSetting(db, BUDGET_SETTINGS_KEY, budgetSettingsSchema, settings);

// Normalizing (not rejecting) means a stale stored order never breaks the page.
const sectionOrderSchema = z.unknown().transform(normalizeSectionOrder);

export const getSectionOrder = (db: Db) =>
  readSetting(db, SECTION_ORDER_KEY, sectionOrderSchema, DEFAULT_SECTION_ORDER);

export const saveSectionOrder = (db: Db, order: SortableSectionKey[]) =>
  writeSetting(db, SECTION_ORDER_KEY, sectionOrderSchema, order);
