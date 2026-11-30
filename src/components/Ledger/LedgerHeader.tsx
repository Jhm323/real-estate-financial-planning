import "./Ledger.css";

export function LedgerHeader({ labels }: { labels: string[] }) {
  return (
    <div className="ledger__header" role="row">
      {labels.map((label, index) => (
        <span key={`${label}-${index}`} role="columnheader">
          {label}
        </span>
      ))}
    </div>
  );
}
