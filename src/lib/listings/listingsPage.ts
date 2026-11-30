import "server-only";
import { connection } from "next/server";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { listEdits } from "@/lib/db/listingEditsRepo";
import { listMarks } from "@/lib/db/listingNotesRepo";
import { listLocations } from "@/lib/db/locationsRepo";
import { listListings } from "@/lib/db/listingsRepo";
import { getFinancialProfile, getSearchCriteria } from "@/lib/db/settingsRepo";
import { evaluateListing } from "./criteria";
import { applyEdits } from "./listingEdits";
import { cityOptions, filterListings, inTab, isDeleted, type ListingQuery } from "./listingQuery";
import { EMPTY_MARK } from "./notes";
import { sortListings, type ListingView } from "./sortListings";

export interface ListingsPageData {
  views: ListingView[];
  /** Count in the current tab before filtering, for "showing 5 of 57". */
  total: number;
  /** Size of each tab, for the tab labels. */
  counts: { active: number; deleted: number };
  cities: string[];
}

async function loadViews(): Promise<ListingView[]> {
  await connection();
  await requireUser();
  const db = getDb();
  const [profile, criteria, marks, locations, edits, synced] = await Promise.all([
    getFinancialProfile(db),
    getSearchCriteria(db),
    listMarks(db),
    listLocations(db),
    listEdits(db),
    listListings(db),
  ]);
  const listings = synced.map((listing) => applyEdits(listing, edits.get(listing.addressKey)));
  return listings.map((listing) => ({
    listing,
    verdict: evaluateListing(listing, criteria, profile),
    mark: marks.get(listing.addressKey) ?? EMPTY_MARK,
    location: locations.get(listing.addressKey),
  }));
}

export async function getListingsPage(query: ListingQuery): Promise<ListingsPageData> {
  const all = await loadViews();
  const tab = inTab(all, query);
  const deleted = all.filter(isDeleted).length;
  return {
    views: sortListings(filterListings(tab, query), query.sort),
    total: tab.length,
    counts: { active: all.length - deleted, deleted },
    cities: cityOptions(tab),
  };
}
