import { randomUUID } from "node:crypto";
import { z } from "zod";
import { httpUrl, optionalNumber, photoUrl } from "@/lib/forms/fields";
import type { ListingSighting, ListingSource } from "./types";

const SOURCES = ["zillow", "redfin", "realtor-com", "homes-com", "manual"] as const satisfies readonly ListingSource[];

export const manualListingSchema = z.object({
  url: httpUrl(),
  source: z.enum(SOURCES).catch("manual"),
  address: z.string().trim().min(3, "Enter the street address").max(200),
  city: z.string().trim().min(1, "Enter the city").max(100),
  state: z.string().trim().toUpperCase().regex(/^[A-Z]{2}$/, "Use the two-letter state code"),
  zip: z.string().trim().regex(/^\d{5}$/, "Enter the 5-digit zip"),
  price: optionalNumber(100_000_000),
  beds: optionalNumber(50),
  baths: optionalNumber(50),
  sqft: optionalNumber(100_000),
  hoaMonthly: optionalNumber(100_000),
  photoUrl: photoUrl(),
});

export type ManualListingInput = z.infer<typeof manualListingSchema>;

export function toSighting(input: ManualListingInput, now = new Date()): ListingSighting {
  return {
    ...input,
    // Unique per add, so adding the same home twice records a second sighting (e.g. a new price).
    sourceRef: `manual:${randomUUID()}`,
    seenAt: now.toISOString(),
  };
}

/** First error message per field, for showing next to inputs. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    errors[field] ??= issue.message;
  }
  return errors;
}
