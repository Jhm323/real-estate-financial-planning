import type { Element } from "domhandler";
import { findAll, findOne, getAttributeValue, textContent } from "domutils";
import { parseDocument } from "htmlparser2";
import type { ListingSighting } from "@/lib/listings/types";
import { statusFromLabel } from "@/lib/listings/status";
import { parseNumber } from "../parseUtils";
import type { RawEmail } from "../types";
import { stateCode } from "../usStates";
import type { EmailParser } from "./types";

const PLATFORM_SIGNATURE = "portal.onehome.com";

/** "Charlotte, North Carolina 28215" */
const CITY_STATE_ZIP = /^(.+?),\s*([A-Za-z .]+?)\s+(\d{5})(?:-\d{4})?$/;

const hasClass = (element: Element, name: string) =>
  (element.attribs.class ?? "").split(/\s+/).includes(name);

const byClass = (name: string) => (element: Element) => hasClass(element, name);

const squish = (text: string) => text.replace(/\s+/g, " ").trim();

/** An attribute's value, or undefined when it's missing or the element wasn't found. */
const attribute = (element: Element | null, name: string) => (element && getAttributeValue(element, name)) || undefined;

function textOf(card: Element, className: string): string[] {
  return findAll(byClass(className), [card]).map((element) => squish(textContent(element)));
}

function specs(line: string | undefined) {
  return {
    beds: parseNumber(line?.match(/([\d.]+)\s*bd\b/i)?.[1]),
    baths: parseNumber(line?.match(/([\d.]+)\s*bth\b/i)?.[1]),
    sqft: parseNumber(line?.match(/([\d,]+)\s*sq\s*ft\b/i)?.[1]),
  };
}

function cityStateZip(line: string | undefined) {
  const match = line?.match(CITY_STATE_ZIP);
  const state = match && stateCode(match[2]);
  return match && state ? { city: match[1].trim(), state, zip: match[3] } : undefined;
}

/** One listing block ("highlight" card): photo, then price, street, city line, specs and status. */
function parseCard(card: Element, email: RawEmail): ListingSighting | undefined {
  const [street] = textOf(card, "highlight-description");
  const place = cityStateZip(textOf(card, "highlight-address")[0]);
  if (!street || !place) return undefined;

  const link = findOne(byClass("highlights-details"), [card]);
  const photo = findOne(byClass("highlight-img"), [card]);
  const badge = findOne((element) => element.name === "img", findAll(byClass("highlight-status"), [card]));
  const status = attribute(badge, "alt");

  return {
    source: "agent-email",
    sourceRef: email.id,
    seenAt: email.receivedAt,
    address: street,
    ...place,
    price: parseNumber(textOf(card, "highlight-price")[0]),
    ...specs(textOf(card, "highlight-specs")[0]),
    status: status ? statusFromLabel(status) : undefined,
    url: attribute(link, "href"),
    photoUrl: attribute(photo, "src"),
  };
}

/**
 * OneHome alerts (Cotality's Matrix MLS), sent when an agent saves a search for you,
 * e.g. Canopy MLS's "Charlotte Property Search" emails from cml@canopylistings.com.
 */
export const onehomeParser: EmailParser = {
  name: "onehome",
  source: "agent-email",
  matches: (email) => Boolean(email.html?.includes(PLATFORM_SIGNATURE)),
  parse(email) {
    if (!email.html) return [];
    const cards = findAll(byClass("highlight"), parseDocument(email.html).children);
    return cards.flatMap((card) => parseCard(card, email) ?? []);
  },
};
