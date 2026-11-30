import { StatTile } from "@/components/FinanceSummary/StatTile";
import type { BudgetSettings } from "@/lib/budget/types";
import type { HomeOutlook } from "@/lib/finance/homeOutlook";
import { formatUsd, formatUsdCents } from "@/lib/format/currency";
import "@/components/FinanceSummary/FinanceSummary.css";

interface OutlookTilesProps {
  outlook: HomeOutlook;
  settings: BudgetSettings;
}

const toneOf = (good: boolean) => (good ? "positive" : "negative");

/** Without a cash figure we can't judge, so show the amount needed without a verdict. */
function CashTile({ outlook }: { outlook: HomeOutlook }) {
  if (!outlook.hasCashEntered) {
    return (
      <StatTile
        label="Cash to close"
        value={formatUsd(outlook.cashToClose)}
        detail="Add your cash under Mortgage assumptions to compare"
      />
    );
  }
  return (
    <StatTile
      label="Cash to close"
      value={formatUsd(outlook.cashToClose)}
      detail={`${formatUsd(outlook.cashLeftAfterClosing)} left of your cash`}
      tone={toneOf(outlook.cashLeftAfterClosing >= 0)}
    />
  );
}

const signed = (amount: number) => `${amount < 0 ? "−" : "+"}${formatUsdCents(Math.abs(amount))}`;

export function OutlookTiles({ outlook, settings }: OutlookTilesProps) {
  const meetsSavings = outlook.savingsRatePercent >= settings.savingsTargetPercent;

  return (
    <div className="finance-summary">
      <StatTile label="Monthly payment" value={formatUsdCents(outlook.payment.total)} detail="Mortgage, tax, insurance, PMI, HOA" />
      <CashTile outlook={outlook} />
      <StatTile
        label="Left over each month"
        value={formatUsdCents(outlook.monthlyLeftOver)}
        detail={`${signed(outlook.monthlyChange)} vs today`}
        tone={toneOf(outlook.monthlyLeftOver >= 0)}
      />
      <StatTile
        label="Savings rate"
        value={`${outlook.savingsRatePercent.toFixed(0)}%`}
        detail={`Goal: ${settings.savingsTargetPercent}%`}
        tone={toneOf(meetsSavings)}
      />
      <StatTile
        label="Lender limits"
        value={outlook.withinLenderLimits ? "Within" : "Over"}
        detail={`Payment vs max ${formatUsdCents(outlook.lenderMaxPayment)} on gross income`}
        tone={toneOf(outlook.withinLenderLimits)}
      />
      <StatTile
        label="Budget ceiling"
        value={outlook.withinBudgetCeiling ? "Fits" : "Over"}
        detail={`Ceiling ${formatUsdCents(outlook.budgetCeiling)}`}
        tone={toneOf(outlook.withinBudgetCeiling)}
      />
    </div>
  );
}
