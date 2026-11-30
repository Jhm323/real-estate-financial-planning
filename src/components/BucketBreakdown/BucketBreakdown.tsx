import { BUCKET_LABELS } from "@/lib/budget/labels";
import type { BucketShare } from "@/lib/budget/summary";
import type { Bucket } from "@/lib/budget/types";
import { formatUsdCents } from "@/lib/format/currency";
import "./BucketBreakdown.css";

const TARGET_PERCENT: Record<Bucket, number> = { needs: 50, wants: 30, savings: 20 };

function BucketBar({ share }: { share: BucketShare }) {
  const target = TARGET_PERCENT[share.bucket];
  // Savings is good when high; needs and wants are good when low.
  const onTrack = share.bucket === "savings" ? share.percent >= target : share.percent <= target;
  const fillClass = `bucket-breakdown__fill bucket-breakdown__fill--${onTrack ? "on-track" : "off-track"}`;

  return (
    <li className="bucket-breakdown__item">
      <div className="bucket-breakdown__labels">
        <span>{BUCKET_LABELS[share.bucket]}</span>
        <span className="bucket-breakdown__numbers">
          {share.percent.toFixed(0)}% · {formatUsdCents(share.amount)} · target {target}%
        </span>
      </div>
      <div className="bucket-breakdown__track">
        <div className={fillClass} style={{ width: `${Math.min(share.percent, 100)}%` }} />
        <div className="bucket-breakdown__target" style={{ left: `${target}%` }} />
      </div>
    </li>
  );
}

export function BucketBreakdown({ buckets }: { buckets: BucketShare[] }) {
  return (
    <ul className="bucket-breakdown">
      {buckets.map((share) => (
        <BucketBar key={share.bucket} share={share} />
      ))}
    </ul>
  );
}
