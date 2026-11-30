/** An email as pulled from Gmail, before any listing parsing. */
export interface RawEmail {
  id: string;
  /** Bare address, lowercased, e.g. "listings@redfin.com". */
  from: string;
  subject: string;
  receivedAt: string;
  text?: string;
  html?: string;
}
