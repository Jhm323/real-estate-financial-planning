import type { Listing } from "@/lib/listings/types";
import { json, type SqlParam } from "./sql";

/** Shape of a row in the listings table (jsonb columns come back parsed). */
export interface ListingRow {
  address_key: string;
  address: string;
  city: string | null;
  state: string | null;
  zip: string | null;
  price: number | null;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  hoa_monthly: number | null;
  status: Listing["status"];
  urls: string[];
  photo_url: string | null;
  sources: Listing["sources"];
  price_history: Listing["priceHistory"];
  first_seen_at: string;
  last_seen_at: string;
}

const orUndefined = <T>(value: T | null) => value ?? undefined;
const orNull = <T>(value: T | undefined) => value ?? null;

export function rowToListing(row: ListingRow): Listing {
  return {
    addressKey: row.address_key,
    address: row.address,
    city: orUndefined(row.city),
    state: orUndefined(row.state),
    zip: orUndefined(row.zip),
    price: orUndefined(row.price),
    beds: orUndefined(row.beds),
    baths: orUndefined(row.baths),
    sqft: orUndefined(row.sqft),
    hoaMonthly: orUndefined(row.hoa_monthly),
    status: row.status,
    urls: row.urls,
    photoUrl: orUndefined(row.photo_url),
    sources: row.sources,
    priceHistory: row.price_history,
    firstSeenAt: row.first_seen_at,
    lastSeenAt: row.last_seen_at,
  };
}

/** Column order for inserts; jsonb columns are cast in SQL. */
export const LISTING_COLUMNS = [
  "address_key", "address", "city", "state", "zip", "price", "beds", "baths", "sqft",
  "hoa_monthly", "status", "urls", "photo_url", "sources", "price_history",
  "first_seen_at", "last_seen_at",
] as const;

const JSONB_COLUMNS = new Set<string>(["urls", "sources", "price_history"]);

export const listingPlaceholders = () =>
  LISTING_COLUMNS.map((column, index) => `$${index + 1}${JSONB_COLUMNS.has(column) ? "::text::jsonb" : ""}`).join(", ");

export function listingParams(listing: Listing): SqlParam[] {
  return [
    listing.addressKey,
    listing.address,
    orNull(listing.city),
    orNull(listing.state),
    orNull(listing.zip),
    orNull(listing.price),
    orNull(listing.beds),
    orNull(listing.baths),
    orNull(listing.sqft),
    orNull(listing.hoaMonthly),
    listing.status,
    json(listing.urls),
    orNull(listing.photoUrl),
    json(listing.sources),
    json(listing.priceHistory),
    listing.firstSeenAt,
    listing.lastSeenAt,
  ];
}
