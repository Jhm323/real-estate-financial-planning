import { z } from "zod";
import type { Geocoder, LatLng } from "./types";

const ENDPOINT = "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress";
const DEFAULT_TIMEOUT_MS = 15_000;

const responseSchema = z.object({
  result: z.object({
    addressMatches: z.array(
      z.object({
        coordinates: z.object({ x: z.number().min(-180).max(180), y: z.number().min(-90).max(90) }),
      }),
    ),
  }),
});

/** Reads the first match from a Census geocoder response. Throws if the shape is unexpected. */
export function parseCensusResponse(body: unknown): LatLng | undefined {
  const match = responseSchema.parse(body).result.addressMatches[0];
  return match && { lat: match.coordinates.y, lng: match.coordinates.x };
}

/**
 * US Census Bureau geocoder: free, no key, US street addresses only.
 * https://geocoding.geo.census.gov/geocoder/
 */
export function censusGeocoder(fetchImpl: typeof fetch = fetch, timeoutMs = DEFAULT_TIMEOUT_MS): Geocoder {
  return async (oneLineAddress) => {
    const url = new URL(ENDPOINT);
    url.search = new URLSearchParams({
      address: oneLineAddress,
      benchmark: "Public_AR_Current",
      format: "json",
    }).toString();

    const response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
    if (!response.ok) throw new Error(`Census geocoder returned HTTP ${response.status}`);
    return parseCensusResponse(await response.json());
  };
}
