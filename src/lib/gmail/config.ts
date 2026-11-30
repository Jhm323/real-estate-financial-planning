import path from "node:path";

// Paths and query are read at call time so scripts can load .env.local first.
const DATA_DIR = path.join(process.cwd(), "data");

export const GMAIL_SCOPES = ["https://www.googleapis.com/auth/gmail.readonly"];

/** The OAuth client file downloaded from Google Cloud Console. */
export const clientSecretsPath = () =>
  process.env.GOOGLE_OAUTH_CLIENT_PATH || path.join(DATA_DIR, "google-oauth-client.json");

/** Where the refresh token is cached after the first login. Keep it private. */
export const tokenPath = () => process.env.GOOGLE_TOKEN_PATH || path.join(DATA_DIR, "google-token.json");

const DEFAULT_QUERY = "from:listings@redfin.com newer_than:90d";

/** Gmail search for listing emails; add agents via GMAIL_LISTINGS_QUERY in .env.local. */
export const listingsQuery = () => process.env.GMAIL_LISTINGS_QUERY?.trim() || DEFAULT_QUERY;
