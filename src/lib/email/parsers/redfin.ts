import { statusFromLabel } from "@/lib/listings/status";
import type { ListingSighting } from "@/lib/listings/types";
import type { RawEmail } from "../types";
import { parseAddressLine, parseNumber, redfinHomeUrl, type AddressParts } from "../parseUtils";
import type { EmailParser } from "./types";

const FACTS_LINE = /\b(Beds?|Baths?|Sq\.\s?Ft)\b/i;

/** Hero-shot URLs carry the listing id: …/api-get-listing-hero-shot/<hash>/<listingId>/heroshot….jpg */
const HERO_SHOT =
  /https:\/\/www\.redfin\.com\/stingray\/do\/api-get-listing-hero-shot\/(?:[0-9a-f]{16,}\/)?(\d+)\/[^"'\s)]+/g;

/** Photos live only in the HTML part; map them by listing id for the text parser. */
function photosByListingId(html: string | undefined): Map<string, string> {
  const photos = new Map<string, string>();
  for (const [url, listingId] of (html ?? "").matchAll(HERO_SHOT)) {
    if (!photos.has(listingId)) photos.set(listingId, url.replace(/&amp;/g, "&"));
  }
  return photos;
}

const factFrom = (line: string, pattern: RegExp) => parseNumber(line.match(pattern)?.[1]);

/** Lines after the facts line, up to the blank line that ends the block. */
function blockLines(lines: string[], start: number): string[] {
  const end = lines.findIndex((line, index) => index >= start && line === "");
  return lines.slice(start, end === -1 ? undefined : end);
}

function listingUrl(block: string[], parts: AddressParts): string | undefined {
  const propertyId = block.join(" ").match(/[?&]propertyId=(\d+)/)?.[1];
  return propertyId ? redfinHomeUrl(parts, propertyId) : undefined;
}

function parseBlock(
  email: RawEmail,
  lines: string[],
  index: number,
  photos: Map<string, string>,
): ListingSighting | undefined {
  const parts = parseAddressLine(lines[index]);
  const facts = lines[index + 1] ?? "";
  if (!parts || !FACTS_LINE.test(facts)) return undefined;

  const block = blockLines(lines, index + 2);
  const priceLine = block.find((line) => line.startsWith("Price:")) ?? "";
  const listingId = block.join(" ").match(/[?&]listingId=(\d+)/)?.[1];

  return {
    source: "redfin",
    sourceRef: email.id,
    seenAt: email.receivedAt,
    ...parts,
    beds: factFrom(facts, /([\d.]+)\s+Beds?/i),
    baths: factFrom(facts, /([\d.]+)\s+Baths?/i),
    sqft: factFrom(facts, /([\d,]+)\s+Sq\.\s?Ft/i),
    price: factFrom(priceLine, /Price:\s*\$([\d,]+)/),
    status: statusFromLabel(lines[index - 1] ?? ""),
    url: listingUrl(block, parts),
    photoUrl: listingId ? photos.get(listingId) : undefined,
  };
}

/**
 * Redfin "instant listing update" alerts. Uses the text/plain part, where each
 * home is: status line, address line, "3 Beds, 2 Baths, 1647 Sq. Ft.", "Price: $…".
 */
export const redfinParser: EmailParser = {
  name: "redfin",
  source: "redfin",
  matches: (email) => email.from === "listings@redfin.com" && Boolean(email.text),
  parse(email) {
    const lines = (email.text ?? "").split(/\r?\n/).map((line) => line.trim());
    const photos = photosByListingId(email.html);
    return lines
      .map((_, index) => parseBlock(email, lines, index, photos))
      .filter((sighting): sighting is ListingSighting => sighting !== undefined);
  },
};
