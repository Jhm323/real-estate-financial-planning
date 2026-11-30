import { getDb } from "@/lib/db/client";
import { censusGeocoder } from "@/lib/geo/censusGeocoder";
import { isExpiredLogin } from "@/lib/gmail/authorize";
import { listingsQuery } from "@/lib/gmail/config";
import { gmailClientFromEnv } from "@/lib/gmail/envClient";
import { fetchEmails } from "@/lib/gmail/fetchEmails";
import { isAuthorizedCron } from "@/lib/sync/cronAuth";
import { describeReport, runListingSync } from "@/lib/sync/runListingSync";

// Fetching ~25 emails and geocoding new homes takes about a minute; leave headroom.
export const maxDuration = 300;

// Alerts from the last two weeks are plenty for a daily run; older ones are already in.
const DAILY_LIMIT = 100;

/**
 * Daily listing sync, called by Vercel Cron (see vercel.json). Not behind the
 * login; it checks Vercel's CRON_SECRET bearer token instead.
 */
export async function GET(request: Request): Promise<Response> {
  if (!isAuthorizedCron(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runListingSync({
      db: getDb(),
      fetchEmails: () => fetchEmails(gmailClientFromEnv(), listingsQuery(), DAILY_LIMIT),
      geocoder: censusGeocoder(),
      onReport: (report) => console.log(`[sync] ${describeReport(report)}`),
    });
    const { emails, totals, geocode } = result;
    console.log(`[sync] done: ${JSON.stringify({ emails, totals, geocode })}`);
    return Response.json({ ok: true, emails, totals, geocode });
  } catch (error) {
    console.error("[sync] failed", error);
    const message = isExpiredLogin(error)
      ? "Gmail sign-in expired. Run `npm run listings:sync` locally, then update GOOGLE_REFRESH_TOKEN in Vercel."
      : "Sync failed. See the function logs in Vercel.";
    return Response.json({ ok: false, error: message }, { status: 500 });
  }
}
