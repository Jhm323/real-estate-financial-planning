import type { ListingSource } from "./types";

export interface ParsedListingUrl {
  url: string;
  source: ListingSource;
  address?: string;
  city?: string;
  state?: string;
  zip?: string;
}

// Words that end a street name, so a slug like "516-Wood-Duck-Point-Rd-Monroe"
// can be split into street and city.
const STREET_SUFFIXES = new Set([
  "st", "street", "rd", "road", "dr", "drive", "ln", "lane", "ave", "avenue", "ct", "court",
  "cir", "circle", "blvd", "boulevard", "pl", "place", "ter", "terrace", "pkwy", "parkway",
  "hwy", "highway", "trl", "trail", "way", "loop", "run", "pt", "point", "xing", "crossing",
  "cv", "cove", "sq", "square", "pass", "path", "walk", "bnd", "bend", "pike", "aly", "alley",
]);

const STATE = /^[A-Z]{2}$/i;
const ZIP = /^\d{5}$/;

const titleCase = (word: string) => (/^\d/.test(word) ? word : word[0].toUpperCase() + word.slice(1).toLowerCase());
const words = (slug: string) => slug.split(/[-\s]+/).filter(Boolean);
const joinTitle = (parts: string[]) => parts.map(titleCase).join(" ");

/**
 * Splits "516 Wood Duck Point Rd Monroe" at the last street suffix that still
 * leaves a city. Route numbers right after a suffix ("Highway 162") stay with the street.
 */
export function splitStreetAndCity(tokens: string[]): { address: string; city?: string } {
  let end = -1;
  tokens.forEach((token, index) => {
    if (index < tokens.length - 1 && STREET_SUFFIXES.has(token.toLowerCase())) end = index;
  });
  if (end === -1) end = tokens.length - 2;
  while (end + 1 < tokens.length - 1 && /^\d+$/.test(tokens[end + 1])) end += 1;
  if (end < 0) return { address: joinTitle(tokens) };
  return { address: joinTitle(tokens.slice(0, end + 1)), city: joinTitle(tokens.slice(end + 1)) };
}

/** redfin.com/NC/Salisbury/3130-Faith-Rd-28146/home/44255877 */
function parseRedfin(parts: string[]): Omit<ParsedListingUrl, "url" | "source"> {
  const [state, city, slug] = parts;
  const tokens = words(slug ?? "");
  const zip = tokens.at(-1);
  if (!state || !city || !zip || !ZIP.test(zip)) return {};
  return { state: state.toUpperCase(), city: joinTitle(words(city)), zip, address: joinTitle(tokens.slice(0, -1)) };
}

/** Shared by Zillow-style slugs: "123-Main-St-Charlotte-NC-28203". */
function parseStreetCityStateZip(tokens: string[]): Omit<ParsedListingUrl, "url" | "source"> {
  const zip = tokens.at(-1);
  const state = tokens.at(-2);
  if (!zip || !ZIP.test(zip) || !state || !STATE.test(state)) return {};
  return { ...splitStreetAndCity(tokens.slice(0, -2)), state: state.toUpperCase(), zip };
}

/** zillow.com/homedetails/123-Main-St-Charlotte-NC-28203/12345_zpid/ */
const parseZillow = (parts: string[]) =>
  parts[0] === "homedetails" && parts[1] ? parseStreetCityStateZip(words(parts[1])) : {};

/** realtor.com/realestateandhomes-detail/123-Main-St_Charlotte_NC_28203_M12345-67890 */
function parseRealtor(parts: string[]): Omit<ParsedListingUrl, "url" | "source"> {
  if (parts[0] !== "realestateandhomes-detail" || !parts[1]) return {};
  const [street, city, state, zip] = parts[1].split("_");
  if (!street || !city || !state || !STATE.test(state) || !zip || !ZIP.test(zip)) return {};
  return { address: joinTitle(words(street)), city: joinTitle(words(city)), state: state.toUpperCase(), zip };
}

/** homes.com/property/123-main-st-charlotte-nc/abc123/ (no zip in the URL) */
function parseHomesCom(parts: string[]): Omit<ParsedListingUrl, "url" | "source"> {
  if (parts[0] !== "property" || !parts[1]) return {};
  const tokens = words(parts[1]);
  const state = tokens.at(-1);
  if (!state || !STATE.test(state)) return {};
  return { ...splitStreetAndCity(tokens.slice(0, -1)), state: state.toUpperCase() };
}

const SITES: { host: RegExp; source: ListingSource; parse: (parts: string[]) => Omit<ParsedListingUrl, "url" | "source"> }[] = [
  { host: /(^|\.)redfin\.com$/, source: "redfin", parse: parseRedfin },
  { host: /(^|\.)zillow\.com$/, source: "zillow", parse: parseZillow },
  { host: /(^|\.)realtor\.com$/, source: "realtor-com", parse: parseRealtor },
  { host: /(^|\.)homes\.com$/, source: "homes-com", parse: parseHomesCom },
];

/**
 * Reads what a listing link itself reveals; nothing is fetched. Returns
 * undefined for anything that isn't an http(s) URL.
 */
export function parseListingUrl(raw: string): ParsedListingUrl | undefined {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return undefined;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return undefined;

  // Drop tracking parameters; keep a clean link to the listing.
  const clean = `${url.origin}${url.pathname}`;
  const parts = url.pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const site = SITES.find(({ host }) => host.test(url.hostname));
  if (!site) return { url: clean, source: "manual" };
  return { url: clean, source: site.source, ...site.parse(parts) };
}
