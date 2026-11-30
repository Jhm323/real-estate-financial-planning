import { deleteIncomeAction, saveIncomeAction } from "@/app/finances/actions";
import { LedgerActions } from "@/components/Ledger/LedgerActions";
import { MoneyInput } from "@/components/Ledger/MoneyInput";
import { TextInput } from "@/components/Ledger/TextInput";
import type { IncomeSource } from "@/lib/budget/types";

/** One editable income line; with no `income` it's the add-new row. */
export function IncomeRow({ income }: { income?: IncomeSource }) {
  const rowClass = income ? "ledger__row" : "ledger__row ledger__row--new";

  return (
    <form className={rowClass} action={saveIncomeAction}>
      <input type="hidden" name="id" defaultValue={income?.id ?? ""} />
      <TextInput name="name" label="Source" defaultValue={income?.name} required />
      <MoneyInput name="projectedMonthly" label="Projected monthly" defaultValue={income?.projectedMonthly} />
      <MoneyInput name="actualMonthly" label="Actual monthly" defaultValue={income?.actualMonthly} />
      <TextInput name="notes" label="Notes" defaultValue={income?.notes} />
      <LedgerActions deleteAction={income ? deleteIncomeAction : undefined} />
    </form>
  );
}
