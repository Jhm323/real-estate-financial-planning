"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { getDb } from "@/lib/db/client";
import { saveNote, setDeleted, setFavorite } from "@/lib/db/listingNotesRepo";
import { addressKeySchema } from "@/lib/listings/notes";

/** Called from the heart button with the new state. Inputs are untrusted, so they're validated. */
export async function setFavoriteAction(addressKey: unknown, favorite: unknown): Promise<void> {
  await requireUser();
  await setFavorite(getDb(), addressKeySchema.parse(addressKey), z.boolean().parse(favorite));
  refresh();
}

export async function saveNoteAction(formData: FormData): Promise<void> {
  await requireUser();
  const note = formData.get("note");
  await saveNote(getDb(), addressKeySchema.parse(formData.get("addressKey")), typeof note === "string" ? note : "");
  refresh();
}

/** Moves a listing to Deleted, or back. Inputs are untrusted, so they're validated. */
export async function setDeletedAction(addressKey: unknown, deleted: unknown): Promise<void> {
  await requireUser();
  await setDeleted(getDb(), addressKeySchema.parse(addressKey), z.boolean().parse(deleted));
  refresh();
}
