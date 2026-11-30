import Link from "next/link";
import { EditListingForm } from "@/components/EditListingForm/EditListingForm";
import { ListingPhoto } from "@/components/ListingCard/ListingPhoto";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { findEdits } from "@/lib/db/listingEditsRepo";
import { findListing } from "@/lib/db/listingsRepo";
import { applyEdits } from "@/lib/listings/listingEdits";
import { addressKeySchema } from "@/lib/listings/notes";

interface EditListingContentProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

function NotFound() {
  return (
    <p className="edit-page__intro">
      Couldn&apos;t find that listing. <Link href="/">Back to listings</Link>
    </p>
  );
}

export async function EditListingContent({ searchParams }: EditListingContentProps) {
  await requireUser();
  const key = addressKeySchema.safeParse(first((await searchParams).home));
  if (!key.success) return <NotFound />;

  const db = getDb();
  const [synced, edits = {}] = await Promise.all([findListing(db, key.data), findEdits(db, key.data)]);
  if (!synced) return <NotFound />;
  const current = applyEdits(synced, edits);

  return (
    <>
      <p className="edit-page__address">{synced.address}</p>
      <div className="edit-page__photo">
        <ListingPhoto url={current.photoUrl} address={synced.address} />
      </div>
      {/* Keyed so a different listing (or saved edits) resets the form's defaults. */}
      <EditListingForm key={`${synced.addressKey}:${JSON.stringify(edits)}`} synced={synced} edits={edits} />
    </>
  );
}
