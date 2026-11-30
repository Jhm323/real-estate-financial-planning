import type { ListingSighting } from "@/lib/listings/types";
import { htmlToText, squish } from "../htmlToText";
import { parseAddressLine, parseNumber } from "../parseUtils";
import type { RawEmail } from "../types";
import type { EmailParser } from "./types";

/** "$435,000 3 bds 2.5 ba 3147 sqft 114 Elm Road, Kannapolis, NC 28081" (sqft optional). */
const LISTING =
  /\$([\d,]+)\s+(\d+(?:\.\d+)?)\s+bds?\s+(\d+(?:\.\d+)?)\s+ba\s+(?:([\d,]+)\s+sqft\s+)?(.+?,\s*[^,]+?,\s*[A-Z]{2}\s+\d{5})/gi;

// Handles "View Listing [url]" and, when the link wraps only a button image,
// "View Listing[img:…]https://…".
const VIEW_LISTING = /View Listing\s*(?:\[img:[^\]]*\]\s*)?\[?(https?:\/\/[^\]\s]+)/i;

const PLATFORM_SIGNATURE = "insiderealestate.com";

const IMAGE = /\[img:(https?:\/\/[^\]\s]+)\]/g;

// Agent logos, headshots, icons and tracking pixels aren't listing photos.
const NOT_A_PHOTO = /\/profiles\/|logo|avatar|icon|\.gif(\?|$)/i;

/** The listing photo is the last real image before the listing's price. */
function photoBefore(text: string, from: number, to: number): string | undefined {
  const photos = [...text.slice(from, to).matchAll(IMAGE)]
    .map((match) => match[1])
    .filter((url) => !NOT_A_PHOTO.test(url));
  return photos.at(-1);
}

function bodyText(email: RawEmail): string {
  return squish(email.html ? htmlToText(email.html) : (email.text ?? ""));
}

/**
 * Agent alerts sent through kvCORE / Inside Real Estate, the IDX platform behind
 * many agents' "Just Listed" and "Property Alert" emails.
 */
export const kvcoreParser: EmailParser = {
  name: "kvcore",
  source: "agent-email",
  matches: (email) =>
    Boolean(email.html?.includes(PLATFORM_SIGNATURE) || email.text?.includes(PLATFORM_SIGNATURE)),
  parse(email) {
    const text = bodyText(email);
    const matches = [...text.matchAll(LISTING)];

    return matches.flatMap((match, index): ListingSighting[] => {
      const parts = parseAddressLine(match[5]);
      if (!parts) return [];

      // Each card is: photo, price/facts/address, then its "View Listing" link.
      const previousEnd = index === 0 ? 0 : matches[index - 1].index + matches[index - 1][0].length;
      const end = match.index + match[0].length;
      const until = matches[index + 1]?.index ?? text.length;
      const url = text.slice(end, until).match(VIEW_LISTING)?.[1];

      return [
        {
          source: "agent-email",
          sourceRef: email.id,
          seenAt: email.receivedAt,
          ...parts,
          price: parseNumber(match[1]),
          beds: parseNumber(match[2]),
          baths: parseNumber(match[3]),
          sqft: parseNumber(match[4]),
          url,
          photoUrl: photoBefore(text, previousEnd, match.index),
        },
      ];
    });
  },
};
