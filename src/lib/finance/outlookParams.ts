import { z } from "zod";

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

const outlookParamsSchema = z.object({
  home: z.string().trim().min(1).max(200).optional(),
  // Blank or junk price falls back to the listing's own price.
  price: z.coerce.number().finite().positive().max(100_000_000).optional().catch(undefined),
});

export type OutlookParams = z.infer<typeof outlookParamsSchema>;

/** Reads ?home=<addressKey>&price=<n> from the Finances URL. */
export function parseOutlookParams(params: SearchParams): OutlookParams {
  const raw = { home: first(params.home) || undefined, price: first(params.price) || undefined };
  const parsed = outlookParamsSchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}
