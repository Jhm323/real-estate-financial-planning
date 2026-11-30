import type { ListingSighting, ListingSource } from "@/lib/listings/types";
import type { RawEmail } from "../types";

export interface EmailParser {
  name: string;
  source: ListingSource;
  matches(email: RawEmail): boolean;
  parse(email: RawEmail): ListingSighting[];
}
