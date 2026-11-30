import { z } from "zod";

export interface ListingMark {
  favorite: boolean;
  note?: string;
  /** Set when we've deleted (hidden) the listing; it moves to the Deleted tab. */
  deletedAt?: string;
}

export const EMPTY_MARK: ListingMark = { favorite: false };

export const NOTE_MAX_LENGTH = 2000;

export const noteSchema = z
  .string()
  .trim()
  .max(NOTE_MAX_LENGTH, `Notes are limited to ${NOTE_MAX_LENGTH} characters`)
  .transform((value) => value || undefined);

export const addressKeySchema = z.string().trim().min(1).max(200);
