"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { saveEdits } from "@/lib/db/listingEditsRepo";
import { formDataToObject } from "@/lib/forms/formData";
import { cardId } from "@/lib/listings/cardId";
import { listingEditsSchema, type ListingEdits } from "@/lib/listings/listingEdits";
import { fieldErrors } from "@/lib/listings/manualListing";
import { addressKeySchema } from "@/lib/listings/notes";

export interface EditListingState {
  errors?: Record<string, string>;
}

const RESET_INTENT = "reset";

/** Saves the form's edits, or clears them all when "Undo all edits" was pressed. */
export async function saveListingEditsAction(_previous: EditListingState, formData: FormData): Promise<EditListingState> {
  await requireUser();
  const key = addressKeySchema.parse(formData.get("addressKey"));

  let edits: ListingEdits = {};
  if (formData.get("intent") !== RESET_INTENT) {
    const parsed = listingEditsSchema.safeParse(formDataToObject(formData));
    if (!parsed.success) return { errors: fieldErrors(parsed.error) };
    edits = parsed.data;
  }

  await saveEdits(getDb(), key, edits);
  redirect(`/#${cardId(key)}`);
}
