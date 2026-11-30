"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { findListing, recordSighting } from "@/lib/db/listingsRepo";
import { formDataToObject } from "@/lib/forms/formData";
import { censusGeocoder } from "@/lib/geo/censusGeocoder";
import { geocodeListing } from "@/lib/geo/geocodeListings";
import { addressKey } from "@/lib/listings/address";
import { cardId } from "@/lib/listings/cardId";
import { fieldErrors, manualListingSchema, toSighting } from "@/lib/listings/manualListing";

export interface AddListingState {
  errors?: Record<string, string>;
}

// Keep the form snappy; if the lookup is slow, `npm run listings:geocode` places it later.
const GEOCODE_TIMEOUT_MS = 5_000;

export async function addListingAction(_previous: AddListingState, formData: FormData): Promise<AddListingState> {
  await requireUser();
  const parsed = manualListingSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const db = getDb();
  const sighting = toSighting(parsed.data);
  await recordSighting(db, sighting);

  const key = addressKey(sighting.address, sighting.zip);
  const listing = await findListing(db, key);
  if (listing) await geocodeListing(db, listing, censusGeocoder(fetch, GEOCODE_TIMEOUT_MS));

  redirect(`/#${cardId(key)}`);
}
