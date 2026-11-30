import type { LatLng } from "@/lib/geo/types";
import type { Listing } from "@/lib/listings/types";
import { listListings } from "./listingsRepo";
import type { Db } from "./sql";

interface LocationRow {
  address_key: string;
  lat: number;
  lng: number;
}

export async function listLocations(db: Db): Promise<Map<string, LatLng>> {
  const rows = await db.query<LocationRow>(
    "SELECT address_key, lat, lng FROM listing_locations WHERE status = 'found'",
  );
  return new Map(rows.map((row) => [row.address_key, { lat: row.lat, lng: row.lng }]));
}

/** Listings never looked up, plus (when retrying) ones the geocoder couldn't match before. */
export async function listingsNeedingLocation(db: Db, { retryNotFound = false } = {}): Promise<Listing[]> {
  const checked = await db.query<{ address_key: string }>(
    `SELECT address_key FROM listing_locations ${retryNotFound ? "WHERE status = 'found'" : ""}`,
  );
  const done = new Set(checked.map((row) => row.address_key));
  return (await listListings(db)).filter((listing) => !done.has(listing.addressKey));
}

export async function saveLocation(db: Db, key: string, location: LatLng | undefined): Promise<void> {
  await db.query(
    `INSERT INTO listing_locations (address_key, status, lat, lng, checked_at) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (address_key) DO UPDATE SET status = excluded.status, lat = excluded.lat,
       lng = excluded.lng, checked_at = excluded.checked_at`,
    [key, location ? "found" : "not_found", location?.lat ?? null, location?.lng ?? null, new Date().toISOString()],
  );
}
