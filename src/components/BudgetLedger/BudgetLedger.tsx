import { LedgerHeader } from "@/components/Ledger/LedgerHeader";
import { monthlyAmount } from "@/lib/budget/frequency";
import type { BudgetGroup, BudgetItem } from "@/lib/budget/types";
import { formatUsdCents } from "@/lib/format/currency";
import { BudgetItemRow } from "./BudgetItemRow";

interface BudgetLedgerProps {
  group: BudgetGroup;
  label: string;
  items: BudgetItem[];
}

export function BudgetLedger({ group, label, items }: BudgetLedgerProps) {
  const groupItems = items.filter((item) => item.group === group);
  const subtotal = groupItems.reduce((total, item) => total + monthlyAmount(item), 0);
  const showHousing = group === "bills";
  const labels = ["Name", "Amount", "Every", "Monthly", "Bucket", showHousing ? "Housing" : "", "Notes", ""];

  return (
    <div className="ledger ledger--budget" role="table" aria-label={label}>
      <LedgerHeader labels={labels} />
      {groupItems.map((item) => (
        <BudgetItemRow key={item.id} group={group} item={item} showHousing={showHousing} />
      ))}
      <BudgetItemRow group={group} showHousing={showHousing} />
      <div className="ledger__footer" role="row">
        <span>Subtotal per month</span>
        <span />
        <span />
        <span>{formatUsdCents(subtotal)}</span>
      </div>
    </div>
  );
}
