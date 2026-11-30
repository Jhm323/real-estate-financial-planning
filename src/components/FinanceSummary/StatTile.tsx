import "./FinanceSummary.css";

interface StatTileProps {
  label: string;
  value: string;
  detail?: string;
  tone?: "positive" | "negative";
}

export function StatTile({ label, value, detail, tone }: StatTileProps) {
  const valueClass = tone ? `stat-tile__value stat-tile__value--${tone}` : "stat-tile__value";

  return (
    <div className="stat-tile">
      <span className="stat-tile__label">{label}</span>
      <span className={valueClass}>{value}</span>
      {detail && <span className="stat-tile__detail">{detail}</span>}
    </div>
  );
}
