const SUFFIXES: Record<string, string> = {
  street: "st", avenue: "ave", av: "ave", road: "rd", drive: "dr",
  lane: "ln", court: "ct", circle: "cir", boulevard: "blvd", place: "pl",
  terrace: "ter", parkway: "pkwy", highway: "hwy", trail: "trl", way: "way",
};

const DIRECTIONS: Record<string, string> = {
  north: "n", south: "s", east: "e", west: "w",
  northeast: "ne", northwest: "nw", southeast: "se", southwest: "sw",
};

const UNIT_WORDS = new Set(["apt", "apartment", "unit", "ste", "suite", "#"]);

function abbreviate(word: string): string {
  return SUFFIXES[word] ?? DIRECTIONS[word] ?? word;
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/#/g, " # ")
    .replace(/[.,]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

/** Pulls "apt 4b" / "#4b" / "unit 4b" out so units compare equal. */
function splitUnit(tokens: string[]): { street: string[]; unit?: string } {
  const index = tokens.findIndex((token) => UNIT_WORDS.has(token));
  if (index === -1 || index === tokens.length - 1) return { street: tokens };
  return { street: tokens.slice(0, index), unit: tokens[index + 1] };
}

/**
 * Builds a comparison key so the same house from Zillow, Redfin and an agent
 * email merges into one record. Not a postal standardizer; just enough to
 * line up common spelling differences.
 */
export function addressKey(street: string, zip?: string): string {
  const { street: streetTokens, unit } = splitUnit(tokenize(street));
  const parts = streetTokens.map(abbreviate);
  if (unit) parts.push(`unit-${unit}`);
  const zip5 = zip?.match(/\d{5}/)?.[0];
  if (zip5) parts.push(zip5);
  return parts.join(" ");
}
