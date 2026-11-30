import { describe, expect, it } from "vitest";
import { DEFAULT_FINANCIAL_PROFILE } from "@/lib/finance/schema";
import { DEFAULT_SECTION_ORDER } from "@/lib/layout/financeSections";
import {
  getFinancialProfile,
  getSearchCriteria,
  getSectionOrder,
  saveFinancialProfile,
  saveSearchCriteria,
  saveSectionOrder,
} from "./settingsRepo";
import { makeTestDb } from "./testDb";

describe("settingsRepo", () => {
  it("returns defaults before anything is saved", async () => {
    const db = await makeTestDb();
    expect(await getFinancialProfile(db)).toEqual(DEFAULT_FINANCIAL_PROFILE);
    expect(await getSearchCriteria(db)).toEqual({ cities: [] });
  });

  it("round-trips saved values", async () => {
    const db = await makeTestDb();
    await saveFinancialProfile(db, { ...DEFAULT_FINANCIAL_PROFILE, annualIncome: 180_000 });
    await saveSearchCriteria(db, { minBeds: 3, cities: ["louisville"] });
    expect((await getFinancialProfile(db)).annualIncome).toBe(180_000);
    expect(await getSearchCriteria(db)).toEqual({ minBeds: 3, cities: ["louisville"] });
  });

  it("rejects invalid values", async () => {
    const db = await makeTestDb();
    await expect(saveFinancialProfile(db, { ...DEFAULT_FINANCIAL_PROFILE, downPaymentPercent: 150 })).rejects.toThrow();
  });
});

describe("section order", () => {
  it("defaults, saves and normalizes a stale stored order", async () => {
    const db = await makeTestDb();
    expect(await getSectionOrder(db)).toEqual(DEFAULT_SECTION_ORDER);

    await saveSectionOrder(db, ["mortgage", ...DEFAULT_SECTION_ORDER.filter((key) => key !== "mortgage")]);
    expect((await getSectionOrder(db))[0]).toBe("mortgage");

    await db.query("UPDATE settings SET value = $1::text::jsonb WHERE key = 'financeSectionOrder'", ['["bills","retired"]']);
    expect(await getSectionOrder(db)).toEqual(["bills", ...DEFAULT_SECTION_ORDER.filter((key) => key !== "bills")]);
  });
});
