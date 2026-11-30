import { describe, expect, it } from "vitest";
import {
  addBudgetItem,
  addIncome,
  deleteBudgetItem,
  deleteIncome,
  listBudgetItems,
  listIncomes,
  updateBudgetItem,
  updateIncome,
} from "./budgetRepo";
import { getBudgetSettings, saveBudgetSettings } from "./settingsRepo";
import { makeTestDb } from "./testDb";

const rent = {
  group: "bills" as const,
  name: "Rent",
  amount: 1500,
  everyCount: 1,
  everyUnit: "month" as const,
  bucket: "needs" as const,
  isHousing: true,
};

describe("budgetRepo", () => {
  it("adds, updates and deletes income", async () => {
    const db = await makeTestDb();
    const id = await addIncome(db, { name: "Pay", projectedMonthly: 5000, actualMonthly: 4900 });
    await updateIncome(db, id, { name: "Pay", projectedMonthly: 5000, actualMonthly: 5000, notes: "raise" });
    expect(await listIncomes(db)).toEqual([
      { id, name: "Pay", projectedMonthly: 5000, actualMonthly: 5000, notes: "raise" },
    ]);
    await deleteIncome(db, id);
    expect(await listIncomes(db)).toEqual([]);
  });

  it("adds, updates and deletes budget items", async () => {
    const db = await makeTestDb();
    const id = await addBudgetItem(db, rent);
    await updateBudgetItem(db, id, { ...rent, amount: 2000 });
    expect(await listBudgetItems(db)).toEqual([{ ...rent, id, amount: 2000, notes: undefined }]);
    await deleteBudgetItem(db, id);
    expect(await listBudgetItems(db)).toEqual([]);
  });

  it("rejects bad input and missing rows", async () => {
    const db = await makeTestDb();
    await expect(addBudgetItem(db, { ...rent, name: "  " })).rejects.toThrow();
    await expect(updateBudgetItem(db, 999, rent)).rejects.toThrow("not found");
    await expect(deleteIncome(db, 999)).rejects.toThrow("not found");
  });

  it("stores budget settings", async () => {
    const db = await makeTestDb();
    expect(await getBudgetSettings(db)).toEqual({ emergencyFundMonths: 6, savingsTargetPercent: 20 });
    await saveBudgetSettings(db, { emergencyFundMonths: 3, savingsTargetPercent: 15 });
    expect((await getBudgetSettings(db)).emergencyFundMonths).toBe(3);
  });
});
