import { addressKeySchema, noteSchema, type ListingMark } from "@/lib/listings/notes";
import { assertListingExists } from "./listingsRepo";
import type { Db, SqlParam } from "./sql";

interface NoteRow {
  address_key: string;
  favorite: boolean;
  note: string | null;
  deleted_at: string | null;
}

// `column` is one of these literals, never user input.
async function update(db: Db, rawKey: string, column: "favorite" | "note" | "deleted_at", value: SqlParam): Promise<void> {
  const key = addressKeySchema.parse(rawKey);
  await db.transaction(async (tx) => {
    await assertListingExists(tx, key);
    await tx.query(
      `INSERT INTO listing_notes (address_key, ${column}, updated_at) VALUES ($1, $2, $3)
       ON CONFLICT (address_key) DO UPDATE SET ${column} = excluded.${column}, updated_at = excluded.updated_at`,
      [key, value, new Date().toISOString()],
    );
  });
}

export async function listMarks(db: Db): Promise<Map<string, ListingMark>> {
  const rows = await db.query<NoteRow>("SELECT address_key, favorite, note, deleted_at FROM listing_notes");
  return new Map(
    rows.map((row) => [
      row.address_key,
      { favorite: row.favorite, note: row.note ?? undefined, deletedAt: row.deleted_at ?? undefined },
    ]),
  );
}

export async function setFavorite(db: Db, key: string, favorite: boolean): Promise<void> {
  await update(db, key, "favorite", favorite);
}

export async function saveNote(db: Db, key: string, note: string): Promise<void> {
  await update(db, key, "note", noteSchema.parse(note) ?? null);
}

/** Hides a listing (moves it to Deleted) or restores it. Its data stays, so syncs don't re-add it. */
export async function setDeleted(db: Db, key: string, deleted: boolean): Promise<void> {
  await update(db, key, "deleted_at", deleted ? new Date().toISOString() : null);
}
