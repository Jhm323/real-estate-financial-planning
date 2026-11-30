import { gmail, type gmail_v1 } from "@googleapis/gmail";
import type { OAuth2Client } from "google-auth-library";
import type { RawEmail } from "@/lib/email/types";
import { toRawEmail } from "./toRawEmail";

const PAGE_SIZE = 100;

async function listMessageIds(api: gmail_v1.Gmail, query: string, limit: number): Promise<string[]> {
  const ids: string[] = [];
  let pageToken: string | undefined;

  do {
    const { data } = await api.users.messages.list({
      userId: "me",
      q: query,
      maxResults: Math.min(PAGE_SIZE, limit - ids.length),
      pageToken,
    });
    ids.push(...(data.messages ?? []).flatMap((m) => (m.id ? [m.id] : [])));
    pageToken = data.nextPageToken ?? undefined;
  } while (pageToken && ids.length < limit);

  return ids;
}

/** Fetches matching messages, newest first. Read-only. */
export async function fetchEmails(auth: OAuth2Client, query: string, limit: number): Promise<RawEmail[]> {
  const api = gmail({ version: "v1", auth });
  const ids = await listMessageIds(api, query, limit);

  const emails: RawEmail[] = [];
  // Sequential keeps us well under Gmail's per-user rate limits.
  for (const id of ids) {
    const { data } = await api.users.messages.get({ userId: "me", id, format: "full" });
    emails.push(toRawEmail(data));
  }
  return emails;
}
