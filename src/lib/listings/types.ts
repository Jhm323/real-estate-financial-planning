export type ListingSource = "zillow" | "redfin" | "realtor-com" | "homes-com" | "agent-email" | "agent-site" | "manual";

export type ListingStatus = "active" | "pending" | "sold" | "off-market";

/** One sighting of a listing, as extracted from a single email or page. */
export interface ListingSighting {
  source: ListingSource;
  /** Where it came from: an email message id or a page URL. */
  sourceRef: string;
  seenAt: string;
  address: string;
  city?: string;
  state?: string;
  zip?: string;
  price?: number;
  beds?: number;
  baths?: number;
  sqft?: number;
  hoaMonthly?: number;
  status?: ListingStatus;
  url?: string;
  photoUrl?: string;
}

export interface PriceChange {
  price: number;
  seenAt: string;
}

/** A property merged from every sighting of it. */
export interface Listing {
  addressKey: string;
  address: string;
  city?: string;
  state?: string;
  zip?: string;
  price?: number;
  beds?: number;
  baths?: number;
  sqft?: number;
  hoaMonthly?: number;
  status: ListingStatus;
  urls: string[];
  photoUrl?: string;
  sources: ListingSource[];
  priceHistory: PriceChange[];
  firstSeenAt: string;
  lastSeenAt: string;
}
