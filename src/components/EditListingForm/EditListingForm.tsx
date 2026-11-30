"use client";

import { useActionState } from "react";
import { saveListingEditsAction, type EditListingState } from "@/app/edit/actions";
import { FormField } from "@/components/FormField/FormField";
import type { ListingEdits } from "@/lib/listings/listingEdits";
import type { Listing } from "@/lib/listings/types";
import "./EditListingForm.css";

const INITIAL_STATE: EditListingState = {};

interface EditListingFormProps {
  /** The listing as synced from email, before our edits. */
  synced: Listing;
  edits: ListingEdits;
}

const fromEmails = (value: string | number | undefined) =>
  value === undefined ? "Not in the listing emails" : `From emails: ${value.toLocaleString()}`;

export function EditListingForm({ synced, edits }: EditListingFormProps) {
  const [state, formAction, pending] = useActionState(saveListingEditsAction, INITIAL_STATE);
  const errors = state.errors ?? {};

  return (
    <form className="edit-listing" action={formAction}>
      <input type="hidden" name="addressKey" defaultValue={synced.addressKey} />

      <FormField
        name="photoUrl"
        label="Photo link"
        type="url"
        placeholder="https://…"
        hint="Right-click a photo on Zillow or Redfin → Copy image address"
        defaultValue={edits.photoUrl}
        error={errors.photoUrl}
      />
      <FormField
        name="url"
        label="Listing link"
        type="url"
        placeholder="https://…"
        hint={synced.urls[0] ? "Replaces the View listing link" : "Not in the listing emails"}
        defaultValue={edits.url}
        error={errors.url}
      />

      <div className="edit-listing__grid">
        <FormField name="price" label="Price" type="number" step={1} hint={fromEmails(synced.price)} defaultValue={edits.price} error={errors.price} />
        <FormField name="beds" label="Beds" type="number" step={1} hint={fromEmails(synced.beds)} defaultValue={edits.beds} error={errors.beds} />
        <FormField name="baths" label="Baths" type="number" step={0.5} hint={fromEmails(synced.baths)} defaultValue={edits.baths} error={errors.baths} />
        <FormField name="sqft" label="Sq ft" type="number" step={1} hint={fromEmails(synced.sqft)} defaultValue={edits.sqft} error={errors.sqft} />
        <FormField name="hoaMonthly" label="HOA per month" type="number" step={1} hint={fromEmails(synced.hoaMonthly)} defaultValue={edits.hoaMonthly} error={errors.hoaMonthly} />
      </div>

      <p className="edit-listing__note">
        Leave a field blank to use what the listing emails say. Your edits stay put when new emails arrive.
      </p>

      <div className="edit-listing__actions">
        <button className="edit-listing__save" type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <button className="edit-listing__reset" type="submit" name="intent" value="reset" formNoValidate disabled={pending}>
          Undo all edits
        </button>
      </div>
    </form>
  );
}
