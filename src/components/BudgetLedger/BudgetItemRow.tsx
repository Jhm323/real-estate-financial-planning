import { deleteBudgetItemAction, saveBudgetItemAction } from "@/app/finances/actions";
import { LedgerActions } from "@/components/Ledger/LedgerActions";
import { MoneyInput } from "@/components/Ledger/MoneyInput";
import { TextInput } from "@/components/Ledger/TextInput";
import { monthlyAmount } from "@/lib/budget/frequency";
import type { BudgetGroup, BudgetItem } from "@/lib/budget/types";
import { formatUsdCents } from "@/lib/format/currency";
import { BucketSelect } from "./BucketSelect";
import { FrequencyFields } from "./FrequencyFields";

interface BudgetItemRowProps {
  group: BudgetGroup;
  /** Omit for the add-new row. */
  item?: BudgetItem;
  showHousing: boolean;
}

export function BudgetItemRow({ group, item, showHousing }: BudgetItemRowProps) {
  const rowClass = item ? "ledger__row" : "ledger__row ledger__row--new";

  return (
    <form className={rowClass} action={saveBudgetItemAction}>
      <input type="hidden" name="id" defaultValue={item?.id ?? ""} />
      <input type="hidden" name="group" defaultValue={group} />
      <TextInput name="name" label="Name" defaultValue={item?.name} required />
      <MoneyInput name="amount" label="Amount" defaultValue={item?.amount} />
      <FrequencyFields everyCount={item?.everyCount} everyUnit={item?.everyUnit} />
      <span className="ledger__computed">{item ? formatUsdCents(monthlyAmount(item)) : "—"}</span>
      <BucketSelect defaultValue={item?.bucket} />
      {showHousing ? (
        <input
          className="ledger__checkbox"
          type="checkbox"
          name="isHousing"
          aria-label="Current housing cost"
          defaultChecked={item?.isHousing}
        />
      ) : (
        <span />
      )}
      <TextInput name="notes" label="Notes" defaultValue={item?.notes} />
      <LedgerActions deleteAction={item ? deleteBudgetItemAction : undefined} />
    </form>
  );
}
