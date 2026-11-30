import { z } from "zod";
import { httpUrl, optionalNumber, photoUrl } from "@/lib/forms/fields";
import type { Listing } from "./types";

/** Our corrections to a listing. A blank field means "use what the emails said". */
export const listingEditsSchema = z.object({
  photoUrl: photoUrl(),
  url: httpUrl(),
  price: optionalNumber(100_000_000),
  beds: optionalNumber(50),
  baths: optionalNumber(50),
  sqft: optionalNumber(100_000),
  hoaMonthly: optionalNumber(100_000),
});

export type ListingEdits = z.infer<typeof listingEditsSchema>;

/** Drops blank fields so only real overrides are stored. */
export function compactEdits(edits: ListingEdits): ListingEdits {
  return Object.fromEntries(Object.entries(edits).filter(([, value]) => value !== undefined)) as ListingEdits;
}

export const hasEdits = (edits: ListingEdits) => Object.keys(compactEdits(edits)).length > 0;

/** The listing as we want to see it: synced data with our edits on top. */
export function applyEdits(listing: Listing, edits: ListingEdits | undefined): Listing {
  if (!edits) return listing;
  const { url, ...fields } = compactEdits(edits);
  const urls = url ? [url, ...listing.urls.filter((existing) => existing !== url)] : listing.urls;
  return { ...listing, ...fields, urls };
}
