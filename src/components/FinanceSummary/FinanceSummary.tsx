import type { BudgetSummary } from "@/lib/budget/summary";
import type { BudgetSettings } from "@/lib/budget/types";
import { formatUsdCents } from "@/lib/format/currency";
import { StatTile } from "./StatTile";
import "./FinanceSummary.css";

interface FinanceSummaryProps {
  summary: BudgetSummary;
  settings: BudgetSettings;
}

const toneOf = (amount: number) => (amount < 0 ? "negative" : "positive");

export function FinanceSummary({ summary, settings }: FinanceSummaryProps) {
  const difference = summary.incomeDifference;
  const differenceText = `${difference < 0 ? "" : "+"}${formatUsdCents(difference)} vs projected`;

  return (
    <div className="finance-summary">
      <StatTile label="Actual income" value={formatUsdCents(summary.actualIncome)} detail={differenceText} />
      <StatTile label="Monthly cost" value={formatUsdCents(summary.monthlyCost)} detail="Bills + spending" />
      <StatTile
        label="Left over each month"
        value={formatUsdCents(summary.actualBalance)}
        detail={`${formatUsdCents(summary.projectedBalance)} on projected income`}
        tone={toneOf(summary.actualBalance)}
      />
      <StatTile
        label="Emergency fund target"
        value={formatUsdCents(summary.emergencyFundTarget)}
        detail={`${settings.emergencyFundMonths} months of costs`}
      />
      <StatTile label="Current housing" value={formatUsdCents(summary.currentHousing)} detail="Items marked housing" />
      <StatTile
        label="House payment ceiling"
        value={formatUsdCents(summary.housingCeiling)}
        detail={`Still saves ${settings.savingsTargetPercent}% of income`}
      />
    </div>
  );
}
