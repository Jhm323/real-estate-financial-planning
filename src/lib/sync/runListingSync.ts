import type { Db } from "@/lib/db/sql";
import type { RecordResult } from "@/lib/db/listingsRepo";
import { ingestEmails, totalCounts, type EmailReport } from "@/lib/email/ingest";
import type { RawEmail } from "@/lib/email/types";
import { geocodeListings, type GeocodeReport } from "@/lib/geo/geocodeListings";
import type { Geocoder } from "@/lib/geo/types";

export interface ListingSyncDeps {
  db: Db;
  fetchEmails: () => Promise<RawEmail[]>;
  geocoder: Geocoder;
  onReport?: (report: EmailReport) => void;
  onGeocodeProgress?: (done: number, total: number) => void;
}

export interface ListingSyncResult {
  emails: number;
  totals: Record<RecordResult, number>;
  reports: EmailReport[];
  geocode: GeocodeReport;
}

/** Email → listings → map. Shared by `npm run listings:sync` and the daily Vercel job. */
export async function runListingSync(deps: ListingSyncDeps): Promise<ListingSyncResult> {
  const emails = await deps.fetchEmails();
  const reports = await ingestEmails(deps.db, emails, deps.onReport);
  const geocode = await geocodeListings(deps.db, deps.geocoder, { onProgress: deps.onGeocodeProgress });
  return { emails: emails.length, totals: totalCounts(reports), reports, geocode };
}

/** One line per email, for logs. */
export function describeReport(report: EmailReport): string {
  const { created, updated, duplicate } = report.counts;
  const outcome = report.error
    ? `error: ${report.error}`
    : report.parser
      ? `${report.parser}: ${created} new, ${updated} updated, ${duplicate} already seen`
      : "no parser for this sender";
  return `${report.subject.slice(0, 60).padEnd(60)}  ${outcome}`;
}
