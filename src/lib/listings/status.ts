import type { ListingStatus } from "./types";

const STATUS_PATTERNS: [RegExp, ListingStatus][] = [
  [/\b(contingent|pending|under contract)\b/i, "pending"],
  [/\bsold\b/i, "sold"],
  [/\b(off market|delisted|withdrawn|cancel+ed|expired)\b/i, "off-market"],
];

/** Maps a feed's label ("Contingent", "Price Drop", "Sold") to our status. */
export function statusFromLabel(label: string): ListingStatus {
  return STATUS_PATTERNS.find(([pattern]) => pattern.test(label))?.[1] ?? "active";
}
