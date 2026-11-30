/** "$1,234,500" / "1,234" / "2.5" → number; undefined when absent or garbled. */
export function parseNumber(raw: string | undefined): number | undefined {
  if (raw === undefined) return undefined;
  const value = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(value) ? value : undefined;
}

export interface AddressParts {
  address: string;
  city: string;
  state: string;
  zip: string;
}

const ADDRESS_LINE = /^(.+?),\s*([^,]+?),\s*([A-Z]{2})\s+(\d{5})(?:-\d{4})?$/;

/** Parses "123 Main St, Charlotte, NC 28203". */
export function parseAddressLine(line: string): AddressParts | undefined {
  const match = line.trim().match(ADDRESS_LINE);
  if (!match) return undefined;
  const [, address, city, state, zip] = match;
  return { address, city, state, zip };
}

/** Redfin listing page URL, e.g. https://www.redfin.com/NC/Salisbury/3130-Faith-Rd-28146/home/44255877 */
export function redfinHomeUrl(parts: AddressParts, propertyId: string): string {
  const slug = (text: string) => text.trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `https://www.redfin.com/${parts.state}/${slug(parts.city)}/${slug(parts.address)}-${parts.zip}/home/${propertyId}`;
}
