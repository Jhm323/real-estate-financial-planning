import { z } from "zod";
import { DEFAULT_SORT, SORT_KEYS, type ListingView, type SortKey } from "./sortListings";

type SearchParams = Record<string, string | string[] | undefined>;

export interface ListingQuery {
  sort: SortKey;
  /** Lowercased city name; undefined means every city. */
  city?: string;
  heartedOnly: boolean;
  showMap: boolean;
  /** The Deleted tab instead of the main list. */
  showDeleted?: boolean;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const querySchema = z.object({
  sort: z.enum(SORT_KEYS).catch(DEFAULT_SORT),
  city: z.string().trim().toLowerCase().min(1).max(100).optional().catch(undefined),
  hearted: z.literal("1").optional().catch(undefined),
  map: z.literal("0").optional().catch(undefined),
  view: z.literal("deleted").optional().catch(undefined),
});

/** Reads ?sort=&city=&hearted=1&map=0&view=deleted. Anything unrecognized falls back to defaults. */
export function parseListingQuery(params: SearchParams): ListingQuery {
  const { sort, city, hearted, map, view } = querySchema.parse({
    sort: first(params.sort),
    city: first(params.city) || undefined,
    hearted: first(params.hearted),
    map: first(params.map),
    view: first(params.view),
  });
  const query: ListingQuery = { sort, city, heartedOnly: hearted === "1", showMap: map !== "0" };
  return view === "deleted" ? { ...query, showDeleted: true } : query;
}

export const isDeleted = (view: ListingView) => Boolean(view.mark.deletedAt);

/** The main list or the Deleted tab, before any filters. */
export const inTab = (views: ListingView[], query: ListingQuery) =>
  views.filter((view) => isDeleted(view) === Boolean(query.showDeleted));

export function filterListings(views: ListingView[], query: ListingQuery): ListingView[] {
  return views.filter(
    ({ listing, mark }) =>
      (!query.heartedOnly || mark.favorite) && (!query.city || listing.city?.toLowerCase() === query.city),
  );
}

/** Distinct cities for the filter, alphabetical; the first spelling seen wins. */
export function cityOptions(views: ListingView[]): string[] {
  const cities = new Map<string, string>();
  views.forEach(({ listing }) => {
    const key = listing.city?.toLowerCase();
    if (key && !cities.has(key)) cities.set(key, listing.city!);
  });
  return [...cities.values()].sort((a, b) => a.localeCompare(b));
}
