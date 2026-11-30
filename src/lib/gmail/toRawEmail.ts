import type { gmail_v1 } from "@googleapis/gmail";
import type { RawEmail } from "@/lib/email/types";

type Part = gmail_v1.Schema$MessagePart;

const decodeBase64Url = (data: string) => Buffer.from(data, "base64url").toString("utf8");

function header(part: Part | undefined, name: string): string {
  const match = part?.headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase());
  return match?.value ?? "";
}

/** First body of the given type, searching nested multipart sections depth-first. */
function findBody(part: Part | undefined, mimeType: string): string | undefined {
  if (!part) return undefined;
  if (part.mimeType === mimeType && part.body?.data) return decodeBase64Url(part.body.data);
  for (const child of part.parts ?? []) {
    const found = findBody(child, mimeType);
    if (found !== undefined) return found;
  }
  return undefined;
}

/** "Redfin <listings@redfin.com>" → "listings@redfin.com" */
export function bareAddress(from: string): string {
  const angled = from.match(/<([^>]+)>/)?.[1];
  return (angled ?? from).trim().toLowerCase();
}

export function toRawEmail(message: gmail_v1.Schema$Message): RawEmail {
  if (!message.id) throw new Error("Gmail message has no id");
  const receivedMs = Number(message.internalDate);

  return {
    id: message.id,
    from: bareAddress(header(message.payload, "From")),
    subject: header(message.payload, "Subject"),
    receivedAt: Number.isFinite(receivedMs) ? new Date(receivedMs).toISOString() : new Date().toISOString(),
    text: findBody(message.payload, "text/plain"),
    html: findBody(message.payload, "text/html"),
  };
}
