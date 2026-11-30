import { addressKey } from "@/lib/listings/address";
import { fillGaps, listingFromSighting, mergeSighting } from "@/lib/listings/merge";
import type { Listing, ListingSighting } from "@/lib/listings/types";
import { LISTING_COLUMNS, listingParams, listingPlaceholders, rowToListing, type ListingRow } from "./listingRows";
import { json, type Db } from "./sql";

const UPSERT_SQL = `
  INSERT INTO listings (${LISTING_COLUMNS.join(", ")})
  VALUES (${listingPlaceholders()})
  ON CONFLICT (address_key) DO UPDATE SET
  ${LISTING_COLUMNS.filter((c) => c !== "address_key").map((c) => `${c} = excluded.${c}`).join(", ")}
`;

export async function findListing(db: Db, key: string): Promise<Listing | undefined> {
  const [row] = await db.query<ListingRow>("SELECT * FROM listings WHERE address_key = $1", [key]);
  return row && rowToListing(row);
}

/** For saving our own data about a listing: fail clearly if it has gone. */
export async function assertListingExists(db: Db, key: string): Promise<void> {
  const rows = await db.query("SELECT 1 FROM listings WHERE address_key = $1", [key]);
  if (rows.length === 0) throw new Error("That listing no longer exists.");
}

async function hasSighting(db: Db, sourceRef: string, key: string): Promise<boolean> {
  const rows = await db.query("SELECT 1 FROM sightings WHERE source_ref = $1 AND address_key = $2", [sourceRef, key]);
  return rows.length > 0;
}

async function saveListing(db: Db, listing: Listing): Promise<void> {
  await db.query(UPSERT_SQL, listingParams(listing));
}

export type RecordResult = "created" | "updated" | "duplicate";

/** Saves a sighting and folds it into its listing. Safe to call twice for the same email. */
export async function recordSighting(db: Db, sighting: ListingSighting): Promise<RecordResult> {
  const key = addressKey(sighting.address, sighting.zip);

  return db.transaction(async (tx): Promise<RecordResult> => {
    const existing = await findListing(tx, key);

    if (await hasSighting(tx, sighting.sourceRef, key)) {
      if (existing) await saveListing(tx, fillGaps(existing, sighting));
      return "duplicate";
    }

    const listing = existing ? mergeSighting(existing, sighting) : listingFromSighting(sighting);
    await saveListing(tx, listing);
    await tx.query(
      "INSERT INTO sightings (source, source_ref, address_key, seen_at, payload) VALUES ($1, $2, $3, $4, $5::text::jsonb)",
      [sighting.source, sighting.sourceRef, key, sighting.seenAt, json(sighting)],
    );
    return existing ? "updated" : "created";
  });
}

export async function listListings(db: Db): Promise<Listing[]> {
  const rows = await db.query<ListingRow>("SELECT * FROM listings ORDER BY last_seen_at DESC");
  return rows.map(rowToListing);
}
