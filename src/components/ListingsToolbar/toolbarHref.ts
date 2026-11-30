import type { ListingQuery } from "@/lib/listings/listingQuery";
import { DEFAULT_SORT } from "@/lib/listings/sortListings";

/** URL for a query, leaving defaults out so the plain page stays "/". */
export function toolbarHref(query: ListingQuery): string {
  const params = new URLSearchParams();
  if (query.sort !== DEFAULT_SORT) params.set("sort", query.sort);
  if (query.city) params.set("city", query.city);
  if (query.heartedOnly) params.set("hearted", "1");
  if (!query.showMap) params.set("map", "0");
  if (query.showDeleted) params.set("view", "deleted");
  const search = params.toString();
  return search ? `/?${search}` : "/";
}
