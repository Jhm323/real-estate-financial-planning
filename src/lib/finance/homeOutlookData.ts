import "server-only";
import type { BudgetSummary } from "@/lib/budget/summary";
import { getDb } from "@/lib/db/client";
import { findEdits } from "@/lib/db/listingEditsRepo";
import { findListing } from "@/lib/db/listingsRepo";
import { applyEdits } from "@/lib/listings/listingEdits";
import type { Listing } from "@/lib/listings/types";
import { homeOutlook, type HomeOutlook } from "./homeOutlook";
import type { OutlookParams } from "./outlookParams";
import type { FinancialProfile } from "./types";

export type HomeOutlookData =
  | { status: "none" }
  | { status: "missing" }
  /** `outlook` is missing only when neither the listing nor the URL has a price. */
  | { status: "ready"; listing: Listing; outlook?: HomeOutlook };

/** Looks up the chosen listing and runs the numbers at the requested (or listed) price. */
export async function getHomeOutlookData(
  params: OutlookParams,
  profile: FinancialProfile,
  budget: BudgetSummary,
): Promise<HomeOutlookData> {
  if (!params.home) return { status: "none" };

  const db = getDb();
  const [synced, edits] = await Promise.all([findListing(db, params.home), findEdits(db, params.home)]);
  if (!synced) return { status: "missing" };
  const listing = applyEdits(synced, edits);

  const price = params.price ?? listing.price;
  const outlook =
    price === undefined ? undefined : homeOutlook(price, listing.hoaMonthly ?? 0, profile, budget);
  return { status: "ready", listing, outlook };
}
