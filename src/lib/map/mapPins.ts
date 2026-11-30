import type { ListingView } from "@/lib/listings/sortListings";
import { cardId } from "@/lib/listings/cardId";

export type PinTone = "hearted" | "fits" | "misses";

export interface MapPin {
  key: string;
  lat: number;
  lng: number;
  tone: PinTone;
  address: string;
  price?: number;
  photoUrl?: string;
  cardHref: string;
  outlookHref: string;
}

/** [[west, south], [east, north]], the shape MapLibre's fitBounds expects. */
export type Bounds = [[number, number], [number, number]];

function toneOf({ mark, verdict }: ListingView): PinTone {
  if (mark.favorite) return "hearted";
  return verdict.fits ? "fits" : "misses";
}

/** Pins for the listings that have coordinates, in the same order as the cards. */
export function mapPins(views: ListingView[]): MapPin[] {
  return views.flatMap((view): MapPin[] => {
    const { listing, location } = view;
    if (!location) return [];
    return [
      {
        key: listing.addressKey,
        ...location,
        tone: toneOf(view),
        address: listing.address,
        price: listing.price,
        photoUrl: listing.photoUrl,
        cardHref: `#${cardId(listing.addressKey)}`,
        outlookHref: `/finances?${new URLSearchParams({ home: listing.addressKey })}`,
      },
    ];
  });
}

export function pinBounds(pins: MapPin[]): Bounds | undefined {
  if (pins.length === 0) return undefined;
  const lngs = pins.map((pin) => pin.lng);
  const lats = pins.map((pin) => pin.lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
}
