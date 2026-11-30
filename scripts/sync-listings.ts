import { forgetLogin, isExpiredLogin, authorize } from "@/lib/gmail/authorize";
import { listingsQuery } from "@/lib/gmail/config";
import { fetchEmails } from "@/lib/gmail/fetchEmails";
import { censusGeocoder } from "@/lib/geo/censusGeocoder";
import { describeReport, runListingSync } from "@/lib/sync/runListingSync";
import { loadEnv } from "./loadEnv";
import { withScriptDb } from "./scriptDb";

loadEnv();

const DEFAULT_LIMIT = 200;

function readLimit(args: string[]): number {
  const raw = args.find((arg) => arg.startsWith("--limit="))?.split("=")[1];
  const limit = raw === undefined ? DEFAULT_LIMIT : Number(raw);
  if (!Number.isInteger(limit) || limit < 1) throw new Error("--limit must be a positive whole number");
  return limit;
}

async function main() {
  const query = listingsQuery();
  const limit = readLimit(process.argv.slice(2));

  const auth = await authorize((url) => {
    console.log("\nOpen this link to let House Planning read your Gmail (read-only):\n");
    console.log(`  ${url}\n`);
  });

  console.log(`Searching Gmail: ${query}`);
  const result = await withScriptDb((db) =>
    runListingSync({
      db,
      fetchEmails: async () => {
        const emails = await fetchEmails(auth, query, limit);
        console.log(`Fetched ${emails.length} emails. Saving listings…\n`);
        return emails;
      },
      geocoder: censusGeocoder(),
      onReport: (report) => console.log(`  ${describeReport(report)}`),
      onGeocodeProgress: (done, total) => {
        if (done === 1) console.log("\nPlacing homes on the map…");
        if (done % 10 === 0 || done === total) console.log(`  ${done} of ${total} looked up`);
      },
    }),
  );

  const { totals, geocode } = result;
  console.log(`\nDone: ${totals.created} new listings, ${totals.updated} updates, ${totals.duplicate} already seen.`);
  console.log(`Map: placed ${geocode.found}, no match for ${geocode.notFound}, ${geocode.failed} to retry next run.`);
}

main().catch((error: unknown) => {
  if (isExpiredLogin(error)) {
    forgetLogin();
    console.error("Your Google sign-in expired or was revoked. Run this again to sign in.");
  } else {
    console.error(error instanceof Error ? error.message : error);
  }
  process.exit(1);
});
