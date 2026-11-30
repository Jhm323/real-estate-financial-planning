import { BUCKET_LABELS } from "@/lib/budget/labels";
import { BUCKETS, type Bucket } from "@/lib/budget/types";

export function BucketSelect({ defaultValue = "needs" }: { defaultValue?: Bucket }) {
  return (
    <select className="ledger__input" name="bucket" aria-label="50/30/20 bucket" defaultValue={defaultValue}>
      {BUCKETS.map((bucket) => (
        <option key={bucket} value={bucket}>
          {BUCKET_LABELS[bucket]}
        </option>
      ))}
    </select>
  );
}
