import { addressKey } from "./address";
import type { Listing, ListingSighting } from "./types";

function addUnique<T>(items: T[], item: T | undefined): T[] {
  if (item === undefined || items.includes(item)) return items;
  return [...items, item];
}

export function listingFromSighting(sighting: ListingSighting): Listing {
  return {
    addressKey: addressKey(sighting.address, sighting.zip),
    address: sighting.address,
    city: sighting.city,
    state: sighting.state,
    zip: sighting.zip,
    price: sighting.price,
    beds: sighting.beds,
    baths: sighting.baths,
    sqft: sighting.sqft,
    hoaMonthly: sighting.hoaMonthly,
    status: sighting.status ?? "active",
    urls: sighting.url ? [sighting.url] : [],
    photoUrl: sighting.photoUrl,
    sources: [sighting.source],
    priceHistory:
      sighting.price === undefined ? [] : [{ price: sighting.price, seenAt: sighting.seenAt }],
    firstSeenAt: sighting.seenAt,
    lastSeenAt: sighting.seenAt,
  };
}

function nextPriceHistory(listing: Listing, sighting: ListingSighting) {
  const { price, seenAt } = sighting;
  if (price === undefined || price === listing.price) return listing.priceHistory;
  return [...listing.priceHistory, { price, seenAt }];
}

/**
 * Folds a new sighting into an existing listing. Newer sightings win for
 * changing facts (price, status); missing fields never erase known ones.
 */
export function mergeSighting(listing: Listing, sighting: ListingSighting): Listing {
  const isNewer = sighting.seenAt >= listing.lastSeenAt;
  const prefer = <T>(current: T | undefined, incoming: T | undefined) =>
    incoming === undefined ? current : isNewer || current === undefined ? incoming : current;

  return {
    ...listing,
    city: prefer(listing.city, sighting.city),
    state: prefer(listing.state, sighting.state),
    zip: prefer(listing.zip, sighting.zip),
    price: prefer(listing.price, sighting.price),
    beds: prefer(listing.beds, sighting.beds),
    baths: prefer(listing.baths, sighting.baths),
    sqft: prefer(listing.sqft, sighting.sqft),
    hoaMonthly: prefer(listing.hoaMonthly, sighting.hoaMonthly),
    status: prefer(listing.status, sighting.status) ?? listing.status,
    photoUrl: listing.photoUrl ?? sighting.photoUrl,
    urls: addUnique(listing.urls, sighting.url),
    sources: addUnique(listing.sources, sighting.source),
    priceHistory: isNewer ? nextPriceHistory(listing, sighting) : listing.priceHistory,
    firstSeenAt: sighting.seenAt < listing.firstSeenAt ? sighting.seenAt : listing.firstSeenAt,
    lastSeenAt: isNewer ? sighting.seenAt : listing.lastSeenAt,
  };
}

/**
 * Fills fields the listing is missing from a sighting we've already recorded,
 * e.g. a photo added by a newer parser. Never changes price, status or history.
 */
export function fillGaps(listing: Listing, sighting: ListingSighting): Listing {
  return {
    ...listing,
    city: listing.city ?? sighting.city,
    state: listing.state ?? sighting.state,
    zip: listing.zip ?? sighting.zip,
    beds: listing.beds ?? sighting.beds,
    baths: listing.baths ?? sighting.baths,
    sqft: listing.sqft ?? sighting.sqft,
    hoaMonthly: listing.hoaMonthly ?? sighting.hoaMonthly,
    photoUrl: listing.photoUrl ?? sighting.photoUrl,
    urls: addUnique(listing.urls, sighting.url),
  };
}
