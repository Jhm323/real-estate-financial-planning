import { describe, expect, it } from "vitest";
import { listBudgetItems, listIncomes } from "@/lib/db/budgetRepo";
import { getBudgetSettings } from "@/lib/db/settingsRepo";
import { makeTestDb } from "@/lib/db/testDb";
import { importBudget } from "./importBudget";

const data = {
  incomes: [{ name: "Pay", projectedMonthly: 5000, actualMonthly: 5000 }],
  items: [
    { group: "bills", name: "Rent", amount: 1500, everyCount: 1, everyUnit: "month", bucket: "needs", isHousing: true },
  ],
  settings: { emergencyFundMonths: 3, savingsTargetPercent: 25 },
};

describe("importBudget", () => {
  it("loads incomes, items and settings", async () => {
    const db = await makeTestDb();
    expect(await importBudget(db, data)).toEqual({ incomes: 1, items: 1 });
    expect(await listIncomes(db)).toHaveLength(1);
    expect((await listBudgetItems(db))[0].isHousing).toBe(true);
    expect((await getBudgetSettings(db)).emergencyFundMonths).toBe(3);
  });

  it("won't overwrite without replace", async () => {
    const db = await makeTestDb();
    await importBudget(db, data);
    await expect(importBudget(db, data)).rejects.toThrow("--replace");
    await importBudget(db, data, { replace: true });
    expect(await listIncomes(db)).toHaveLength(1);
  });

  it("rejects malformed files without writing anything", async () => {
    const db = await makeTestDb();
    const bad = { ...data, items: [{ ...data.items[0], everyUnit: "fortnight" }] };
    await expect(importBudget(db, bad)).rejects.toThrow();
    expect(await listIncomes(db)).toHaveLength(0);
  });
});
