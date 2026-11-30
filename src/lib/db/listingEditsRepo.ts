import { addressKeySchema } from "@/lib/listings/notes";
import { compactEdits, hasEdits, listingEditsSchema, type ListingEdits } from "@/lib/listings/listingEdits";
import { assertListingExists } from "./listingsRepo";
import { json, type Db } from "./sql";

interface EditsRow {
  address_key: string;
  edits: unknown;
}

// Stored values were validated on save; re-checking guards against hand edits in the database.
const parseStored = (row: EditsRow): ListingEdits => compactEdits(listingEditsSchema.parse(row.edits));

export async function listEdits(db: Db): Promise<Map<string, ListingEdits>> {
  const rows = await db.query<EditsRow>("SELECT address_key, edits FROM listing_edits");
  return new Map(rows.map((row) => [row.address_key, parseStored(row)]));
}

export async function findEdits(db: Db, rawKey: string): Promise<ListingEdits | undefined> {
  const [row] = await db.query<EditsRow>("SELECT address_key, edits FROM listing_edits WHERE address_key = $1", [
    addressKeySchema.parse(rawKey),
  ]);
  return row && parseStored(row);
}

/** Replaces our edits for a listing. Saving no edits removes the row, so synced values show again. */
export async function saveEdits(db: Db, rawKey: string, edits: ListingEdits): Promise<void> {
  const key = addressKeySchema.parse(rawKey);
  await db.transaction(async (tx) => {
    await assertListingExists(tx, key);
    if (!hasEdits(edits)) {
      await tx.query("DELETE FROM listing_edits WHERE address_key = $1", [key]);
      return;
    }
    await tx.query(
      `INSERT INTO listing_edits (address_key, edits, updated_at) VALUES ($1, $2::text::jsonb, $3)
       ON CONFLICT (address_key) DO UPDATE SET edits = excluded.edits, updated_at = excluded.updated_at`,
      [key, json(compactEdits(edits)), new Date().toISOString()],
    );
  });
}
