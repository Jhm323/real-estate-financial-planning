import { z } from "zod";

const blankToUndefined = (value: unknown) => (value === "" || value === null ? undefined : value);

/** A non-negative number field where blank means "not given". */
export const optionalNumber = (max: number) =>
  z.preprocess(blankToUndefined, z.coerce.number().finite().min(0).max(max).optional());

/** A link field where blank means "not given"; `protocols` limits the scheme. */
export const optionalUrl = (protocols: RegExp, message: string) =>
  z.preprocess(blankToUndefined, z.string().trim().url(message).regex(protocols, message).max(2000).optional());

export const httpUrl = () => optionalUrl(/^https?:\/\//, "Enter a web link (http or https)");
export const photoUrl = () => optionalUrl(/^https:\/\//, "Photo links must start with https://");
