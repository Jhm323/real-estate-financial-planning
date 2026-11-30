import type { LatLng } from "@/lib/geo/types";
import type { ListingMark } from "./notes";
import type { ListingVerdict } from "./criteria";
import type { Listing } from "./types";

export interface ListingView {
  listing: Listing;
  verdict: ListingVerdict;
  mark: ListingMark;
  /** Missing until the address has been geocoded. */
  location?: LatLng;
}

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "updated", label: "Recently updated" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "ppsf-asc", label: "Price per sq ft: low to high" },
  { value: "sqft-desc", label: "Size: largest first" },
  { value: "beds-desc", label: "Bedrooms: most first" },
  { value: "price-drop", label: "Biggest price drop" },
  { value: "fits", label: "Best fit first" },
  { value: "location", label: "Location: state, city, zip" },
] as const;

export type SortKey = (typeof SORT_OPTIONS)[number]["value"];
export const SORT_KEYS = SORT_OPTIONS.map((option) => option.value) as [SortKey, ...SortKey[]];
export const DEFAULT_SORT: SortKey = "newest";

type Compare = (a: ListingView, b: ListingView) => number;
type NumberOf = (view: ListingView) => number | undefined;
type TextOf = (view: ListingView) => string | undefined;

/** Numeric comparator; listings missing the value always sort last. */
function byNumber(get: NumberOf, direction: 1 | -1): Compare {
  return (a, b) => {
    const [x, y] = [get(a), get(b)];
    if (x === undefined || y === undefined) return x === y ? 0 : x === undefined ? 1 : -1;
    return (x - y) * direction;
  };
}

function byText(get: TextOf): Compare {
  return (a, b) => {
    const [x, y] = [get(a), get(b)];
    if (!x || !y) return x === y ? 0 : x ? -1 : 1;
    return x.localeCompare(y, undefined, { sensitivity: "base", numeric: true });
  };
}

const byIsoDate = (get: (view: ListingView) => string): Compare => (a, b) => get(b).localeCompare(get(a));

const thenBy = (...compares: Compare[]): Compare => (a, b) => {
  for (const compare of compares) {
    const result = compare(a, b);
    if (result !== 0) return result;
  }
  return 0;
};

const price: NumberOf = ({ listing }) => listing.price;

const pricePerSqft: NumberOf = ({ listing }) =>
  listing.price !== undefined && listing.sqft ? listing.price / listing.sqft : undefined;

/** Amount below the highest price we've seen; undefined when it never dropped. */
const priceDrop: NumberOf = ({ listing }) => {
  const highest = Math.max(...listing.priceHistory.map((change) => change.price));
  const drop = listing.price === undefined ? 0 : highest - listing.price;
  return drop > 0 ? drop : undefined;
};

const COMPARATORS: Record<SortKey, Compare> = {
  newest: byIsoDate(({ listing }) => listing.firstSeenAt),
  updated: byIsoDate(({ listing }) => listing.lastSeenAt),
  "price-asc": byNumber(price, 1),
  "price-desc": byNumber(price, -1),
  "ppsf-asc": byNumber(pricePerSqft, 1),
  "sqft-desc": byNumber(({ listing }) => listing.sqft, -1),
  "beds-desc": byNumber(({ listing }) => listing.beds, -1),
  "price-drop": byNumber(priceDrop, -1),
  fits: thenBy(byNumber(({ verdict }) => (verdict.fits ? 0 : 1), 1), byNumber(price, 1)),
  location: thenBy(
    byText(({ listing }) => listing.state),
    byText(({ listing }) => listing.city),
    byText(({ listing }) => listing.zip),
    byText(({ listing }) => listing.address),
  ),
};

/** Sorted copy; ties fall back to address so the order is stable between visits. */
export function sortListings(views: ListingView[], sort: SortKey): ListingView[] {
  const compare = thenBy(COMPARATORS[sort], byText(({ listing }) => listing.address));
  return [...views].sort(compare);
}
