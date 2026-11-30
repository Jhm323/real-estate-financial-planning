"use client";

import { useActionState } from "react";
import { addListingAction, type AddListingState } from "@/app/add/actions";
import type { ParsedListingUrl } from "@/lib/listings/listingUrl";
import { FormField } from "@/components/FormField/FormField";
import "./AddListingForm.css";

const INITIAL_STATE: AddListingState = {};

interface AddListingFormProps {
  prefill?: ParsedListingUrl;
}

export function AddListingForm({ prefill }: AddListingFormProps) {
  const [state, formAction, pending] = useActionState(addListingAction, INITIAL_STATE);
  const errors = state.errors ?? {};

  return (
    <form className="add-listing__form" action={formAction}>
      <input type="hidden" name="url" defaultValue={prefill?.url ?? ""} />
      <input type="hidden" name="source" defaultValue={prefill?.source ?? "manual"} />

      <div className="add-listing__grid">
        <FormField name="address" label="Street address" required defaultValue={prefill?.address} error={errors.address} />
        <FormField name="city" label="City" required defaultValue={prefill?.city} error={errors.city} />
        <FormField
          name="state"
          label="State"
          required
          placeholder="NC"
          pattern="[A-Za-z]{2}"
          title="Two-letter state code, e.g. NC"
          defaultValue={prefill?.state}
          error={errors.state}
        />
        <FormField
          name="zip"
          label="Zip"
          required
          pattern="\d{5}"
          title="5-digit zip"
          defaultValue={prefill?.zip}
          error={errors.zip}
        />
        <FormField name="price" label="Price" type="number" step={1} error={errors.price} />
        <FormField name="beds" label="Beds" type="number" step={1} error={errors.beds} />
        <FormField name="baths" label="Baths" type="number" step={0.5} error={errors.baths} />
        <FormField name="sqft" label="Sq ft" type="number" step={1} error={errors.sqft} />
        <FormField name="hoaMonthly" label="HOA per month" type="number" step={1} error={errors.hoaMonthly} />
        <FormField name="photoUrl" label="Photo link" type="url" placeholder="https://…" error={errors.photoUrl} />
      </div>

      {errors.url && <p className="add-listing__error">{errors.url}</p>}
      <button className="add-listing__submit" type="submit" disabled={pending}>
        {pending ? "Adding…" : "Add listing"}
      </button>
    </form>
  );
}
