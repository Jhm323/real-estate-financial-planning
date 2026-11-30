import type { MonthlyCostBreakdown } from "@/lib/finance/types";
import { formatUsdCents } from "@/lib/format/currency";
import "./HomeOutlook.css";

const ROWS: { key: keyof MonthlyCostBreakdown; label: string }[] = [
  { key: "principalAndInterest", label: "Principal & interest" },
  { key: "propertyTax", label: "Property tax" },
  { key: "insurance", label: "Homeowners insurance" },
  { key: "pmi", label: "PMI" },
  { key: "hoa", label: "HOA" },
];

export function PaymentBreakdown({ payment }: { payment: MonthlyCostBreakdown }) {
  return (
    <dl className="home-outlook__breakdown">
      {ROWS.filter((row) => payment[row.key] > 0).map((row) => (
        <div key={row.key} className="home-outlook__breakdown-row">
          <dt>{row.label}</dt>
          <dd>{formatUsdCents(payment[row.key])}</dd>
        </div>
      ))}
      <div className="home-outlook__breakdown-row home-outlook__breakdown-row--total">
        <dt>Total per month</dt>
        <dd>{formatUsdCents(payment.total)}</dd>
      </div>
    </dl>
  );
}
