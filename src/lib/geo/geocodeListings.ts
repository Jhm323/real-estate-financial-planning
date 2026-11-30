import type { Db } from "@/lib/db/sql";
import { listingsNeedingLocation, saveLocation } from "@/lib/db/locationsRepo";
import type { Listing } from "@/lib/listings/types";
import type { Geocoder } from "./types";

export interface GeocodeReport {
  found: number;
  notFound: number;
  /** Lookups that errored (network, outage); they're retried next run. */
  failed: number;
}

export function oneLineAddress({ address, city, state, zip }: Listing): string {
  return [address, city, [state, zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

type Outcome = "found" | "notFound" | "failed";

/** Looks up and saves one listing's location. Errors aren't saved, so they're retried later. */
export async function geocodeListing(db: Db, listing: Listing, geocode: Geocoder): Promise<Outcome> {
  try {
    const location = await geocode(oneLineAddress(listing));
    await saveLocation(db, listing.addressKey, location);
    return location ? "found" : "notFound";
  } catch (error) {
    console.warn(`Couldn't geocode ${listing.address}: ${error instanceof Error ? error.message : error}`);
    return "failed";
  }
}

/** Geocodes listings that don't have a location yet, one at a time to be polite to the service. */
export async function geocodeListings(
  db: Db,
  geocode: Geocoder,
  options: { retryNotFound?: boolean; onProgress?: (done: number, total: number) => void } = {},
): Promise<GeocodeReport> {
  const report: GeocodeReport = { found: 0, notFound: 0, failed: 0 };
  const pending = await listingsNeedingLocation(db, options);

  for (const [index, listing] of pending.entries()) {
    report[await geocodeListing(db, listing, geocode)] += 1;
    options.onProgress?.(index + 1, pending.length);
  }
  return report;
}
