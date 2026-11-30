import { z } from "zod";
import { hasCashToClose, withinPaymentLimit } from "@/lib/finance/affordability";
import type { FinancialProfile } from "@/lib/finance/types";
import type { Listing } from "./types";

const optionalCount = z.coerce.number().finite().min(0).optional();

export const searchCriteriaSchema = z.object({
  minBeds: optionalCount,
  minBaths: optionalCount,
  minSqft: optionalCount,
  maxHoaMonthly: optionalCount,
  /** Lowercased city names; empty means anywhere. */
  cities: z.array(z.string().trim().toLowerCase().min(1)).default([]),
});

export type SearchCriteria = z.infer<typeof searchCriteriaSchema>;

export interface ListingVerdict {
  fits: boolean;
  /** Why it doesn't fit; empty when it does. */
  reasons: string[];
}

type Check = (listing: Listing, criteria: SearchCriteria) => string | undefined;

/** A missing value on the listing passes, so we don't hide homes over gaps in an email. */
function atLeast(label: string, value: number | undefined, min: number | undefined) {
  if (value === undefined || min === undefined || value >= min) return undefined;
  return `${label} ${value} is under ${min}`;
}

const checks: Check[] = [
  (l, c) => atLeast("Beds", l.beds, c.minBeds),
  (l, c) => atLeast("Baths", l.baths, c.minBaths),
  (l, c) => atLeast("Sq ft", l.sqft, c.minSqft),
  (l, c) =>
    l.hoaMonthly !== undefined && c.maxHoaMonthly !== undefined && l.hoaMonthly > c.maxHoaMonthly
      ? `HOA $${l.hoaMonthly}/mo is over $${c.maxHoaMonthly}`
      : undefined,
  (l, c) =>
    c.cities.length > 0 && l.city && !c.cities.includes(l.city.toLowerCase())
      ? `${l.city} isn't on the city list`
      : undefined,
];

/**
 * Budget reasons for a listing. Each check is skipped until its input is
 * entered, so a blank field doesn't mark every home as unaffordable.
 */
function budgetReasons(listing: Listing, profile: FinancialProfile): string[] {
  if (listing.price === undefined) return [];
  const reasons: string[] = [];
  if (profile.annualIncome > 0 && !withinPaymentLimit(listing.price, profile, listing.hoaMonthly)) {
    reasons.push("Payment over lender limit");
  }
  if (profile.cashAvailable > 0 && !hasCashToClose(listing.price, profile)) {
    reasons.push("Not enough cash to close");
  }
  return reasons;
}

export function evaluateListing(
  listing: Listing,
  criteria: SearchCriteria,
  profile: FinancialProfile,
): ListingVerdict {
  const reasons = checks
    .map((check) => check(listing, criteria))
    .filter((reason): reason is string => reason !== undefined);

  reasons.push(...budgetReasons(listing, profile));
  if (listing.status === "sold" || listing.status === "off-market") {
    reasons.push(`Listing is ${listing.status}`);
  }

  return { fits: reasons.length === 0, reasons };
}
