import type { Db } from "@/lib/db/sql";
import { recordSighting, type RecordResult } from "@/lib/db/listingsRepo";
import { findParser } from "./parsers/registry";
import type { RawEmail } from "./types";

export interface EmailReport {
  emailId: string;
  subject: string;
  parser?: string;
  counts: Record<RecordResult, number>;
  error?: string;
}

const emptyCounts = (): Record<RecordResult, number> => ({ created: 0, updated: 0, duplicate: 0 });

async function ingestEmail(db: Db, email: RawEmail): Promise<EmailReport> {
  const report: EmailReport = { emailId: email.id, subject: email.subject, counts: emptyCounts() };
  const parser = findParser(email);
  if (!parser) return report;

  report.parser = parser.name;
  try {
    for (const sighting of parser.parse(email)) {
      report.counts[await recordSighting(db, sighting)] += 1;
    }
  } catch (error) {
    // One malformed email shouldn't stop the rest of the batch.
    report.error = error instanceof Error ? error.message : String(error);
  }
  return report;
}

/**
 * One email at a time, so listings that appear in several emails merge in order.
 * `onReport` fires as each email finishes, for progress output.
 */
export async function ingestEmails(
  db: Db,
  emails: RawEmail[],
  onReport: (report: EmailReport) => void = () => {},
): Promise<EmailReport[]> {
  const reports: EmailReport[] = [];
  for (const email of emails) {
    const report = await ingestEmail(db, email);
    onReport(report);
    reports.push(report);
  }
  return reports;
}

export function totalCounts(reports: EmailReport[]): Record<RecordResult, number> {
  return reports.reduce((totals, report) => {
    (Object.keys(totals) as RecordResult[]).forEach((key) => (totals[key] += report.counts[key]));
    return totals;
  }, emptyCounts());
}
