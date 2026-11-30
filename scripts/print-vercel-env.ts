import { randomBytes } from "node:crypto";
import { tokenPath } from "@/lib/gmail/config";
import { readSavedToken } from "@/lib/gmail/credentials";
import { loadEnv } from "./loadEnv";

loadEnv();

/**
 * Prints the settings the daily Vercel sync needs, for pasting into Vercel's
 * Environment Variables page. Runs only on your machine; nothing is sent anywhere.
 */
function main() {
  const token = readSavedToken(tokenPath());
  if (!token) throw new Error("No saved Gmail login. Run `npm run listings:sync` once first.");

  const lines = [
    `CRON_SECRET=${randomBytes(32).toString("hex")}`,
    `GOOGLE_CLIENT_ID=${token.client_id}`,
    `GOOGLE_CLIENT_SECRET=${token.client_secret}`,
    `GOOGLE_REFRESH_TOKEN=${token.refresh_token}`,
    `GMAIL_LISTINGS_QUERY=${process.env.GMAIL_LISTINGS_QUERY ?? ""}`,
  ];
  console.log("\nPaste these into Vercel → Settings → Environment Variables (keep them private):\n");
  console.log(lines.join("\n"));
  console.log("\nCRON_SECRET is new each time you run this; use one value and keep it.\n");
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
