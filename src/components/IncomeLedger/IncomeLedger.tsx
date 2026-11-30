import { LedgerHeader } from "@/components/Ledger/LedgerHeader";
import type { BudgetSummary } from "@/lib/budget/summary";
import type { IncomeSource } from "@/lib/budget/types";
import { formatUsdCents } from "@/lib/format/currency";
import { IncomeRow } from "./IncomeRow";

interface IncomeLedgerProps {
  incomes: IncomeSource[];
  summary: BudgetSummary;
}

export function IncomeLedger({ incomes, summary }: IncomeLedgerProps) {
  return (
    <div className="ledger ledger--income" role="table" aria-label="Monthly net income">
      <LedgerHeader labels={["Source", "Projected", "Actual", "Notes", ""]} />
      {incomes.map((income) => (
        <IncomeRow key={income.id} income={income} />
      ))}
      <IncomeRow />
      <div className="ledger__footer" role="row">
        <span>Total</span>
        <span>{formatUsdCents(summary.projectedIncome)}</span>
        <span>{formatUsdCents(summary.actualIncome)}</span>
      </div>
    </div>
  );
}
