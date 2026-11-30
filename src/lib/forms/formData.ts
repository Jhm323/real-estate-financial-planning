import { z } from "zod";

const idSchema = z.coerce.number().int().positive();

/** Flattens FormData for zod; schemas drop the keys they don't know. */
export const formDataToObject = (formData: FormData) => Object.fromEntries(formData);

export function readId(formData: FormData): number {
  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) throw new Error("Missing or invalid row id");
  return parsed.data;
}

/** Blank id means the row is new. */
export const hasId = (formData: FormData) => Boolean(formData.get("id"));
