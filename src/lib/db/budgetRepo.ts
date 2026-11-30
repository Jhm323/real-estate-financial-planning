import {
  budgetItemInputSchema,
  incomeInputSchema,
  type BudgetItemInput,
  type IncomeInput,
} from "@/lib/budget/schema";
import type { BudgetItem, IncomeSource } from "@/lib/budget/types";
import type { Db, SqlParam } from "./sql";

interface IncomeRow {
  id: number;
  name: string;
  projected_monthly: number;
  actual_monthly: number;
  notes: string | null;
}

interface BudgetItemRow {
  id: number;
  group_name: BudgetItem["group"];
  name: string;
  amount: number;
  every_count: number;
  every_unit: BudgetItem["everyUnit"];
  bucket: BudgetItem["bucket"];
  is_housing: boolean;
  notes: string | null;
}

const toIncome = (row: IncomeRow): IncomeSource => ({
  id: row.id,
  name: row.name,
  projectedMonthly: row.projected_monthly,
  actualMonthly: row.actual_monthly,
  notes: row.notes ?? undefined,
});

const toBudgetItem = (row: BudgetItemRow): BudgetItem => ({
  id: row.id,
  group: row.group_name,
  name: row.name,
  amount: row.amount,
  everyCount: row.every_count,
  everyUnit: row.every_unit,
  bucket: row.bucket,
  isHousing: row.is_housing,
  notes: row.notes ?? undefined,
});

/** [name, projected_monthly, actual_monthly, notes] */
function incomeParams(input: IncomeInput): SqlParam[] {
  const valid = incomeInputSchema.parse(input);
  return [valid.name, valid.projectedMonthly, valid.actualMonthly, valid.notes ?? null];
}

/** [group_name, name, amount, every_count, every_unit, bucket, is_housing, notes] */
function budgetItemParams(input: BudgetItemInput): SqlParam[] {
  const valid = budgetItemInputSchema.parse(input);
  return [
    valid.group,
    valid.name,
    valid.amount,
    valid.everyCount,
    valid.everyUnit,
    valid.bucket,
    valid.isHousing,
    valid.notes ?? null,
  ];
}

function assertFound(rows: unknown[], what: string, id: number): void {
  if (rows.length === 0) throw new Error(`${what} ${id} not found`);
}

export async function listIncomes(db: Db): Promise<IncomeSource[]> {
  const rows = await db.query<IncomeRow>("SELECT * FROM income_sources ORDER BY id");
  return rows.map(toIncome);
}

export async function addIncome(db: Db, input: IncomeInput): Promise<number> {
  const [row] = await db.query<{ id: number }>(
    `INSERT INTO income_sources (name, projected_monthly, actual_monthly, notes)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    incomeParams(input),
  );
  return row.id;
}

export async function updateIncome(db: Db, id: number, input: IncomeInput): Promise<void> {
  const rows = await db.query(
    `UPDATE income_sources SET name = $1, projected_monthly = $2, actual_monthly = $3, notes = $4
     WHERE id = $5 RETURNING id`,
    [...incomeParams(input), id],
  );
  assertFound(rows, "Income", id);
}

export async function deleteIncome(db: Db, id: number): Promise<void> {
  assertFound(await db.query("DELETE FROM income_sources WHERE id = $1 RETURNING id", [id]), "Income", id);
}

export async function listBudgetItems(db: Db): Promise<BudgetItem[]> {
  const rows = await db.query<BudgetItemRow>("SELECT * FROM budget_items ORDER BY id");
  return rows.map(toBudgetItem);
}

export async function addBudgetItem(db: Db, input: BudgetItemInput): Promise<number> {
  const [row] = await db.query<{ id: number }>(
    `INSERT INTO budget_items (group_name, name, amount, every_count, every_unit, bucket, is_housing, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    budgetItemParams(input),
  );
  return row.id;
}

export async function updateBudgetItem(db: Db, id: number, input: BudgetItemInput): Promise<void> {
  const rows = await db.query(
    `UPDATE budget_items SET group_name = $1, name = $2, amount = $3, every_count = $4, every_unit = $5,
       bucket = $6, is_housing = $7, notes = $8
     WHERE id = $9 RETURNING id`,
    [...budgetItemParams(input), id],
  );
  assertFound(rows, "Budget item", id);
}

export async function deleteBudgetItem(db: Db, id: number): Promise<void> {
  assertFound(await db.query("DELETE FROM budget_items WHERE id = $1 RETURNING id", [id]), "Budget item", id);
}
