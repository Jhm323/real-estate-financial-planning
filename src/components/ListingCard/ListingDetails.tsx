import Link from "next/link";
import { DeleteListingButton } from "@/components/DeleteListingButton/DeleteListingButton";
import { formatUsd } from "@/lib/format/currency";
import { editHref } from "@/lib/listings/editHref";
import type { ReactNode } from "react";
import type { ListingView } from "@/lib/listings/sortListings";
import "./ListingCard.css";

function factsLine({ beds, baths, sqft }: ListingView["listing"]): string {
  return [
    beds !== undefined && `${beds} bd`,
    baths !== undefined && `${baths} ba`,
    sqft !== undefined && `${sqft.toLocaleString()} sq ft`,
  ]
    .filter(Boolean)
    .join(" · ");
}

interface ListingDetailsProps extends Pick<ListingView, "listing" | "verdict"> {
  deleted: boolean;
  /** Extra content at the end of the card body, e.g. notes. */
  children?: ReactNode;
}

export function ListingDetails({ listing, verdict, deleted, children }: ListingDetailsProps) {
  return (
    <div className="listing-card__body">
      <h2 className="listing-card__address">{listing.address}</h2>
      {listing.price !== undefined && (
        <p className="listing-card__price">{formatUsd(listing.price)}</p>
      )}
      <p className="listing-card__facts">{factsLine(listing)}</p>
      <p className="listing-card__sources">From {listing.sources.join(", ")}</p>
      {verdict.reasons.length > 0 && (
        <ul className="listing-card__reasons">
          {verdict.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      )}
      <div className="listing-card__actions">
        <Link
          className="listing-card__outlook"
          href={{ pathname: "/finances", query: { home: listing.addressKey } }}
        >
          Financial outlook
        </Link>
        {listing.urls[0] && (
          <a className="listing-card__link" href={listing.urls[0]} target="_blank" rel="noreferrer">
            View listing
          </a>
        )}
        <Link className="listing-card__link" href={editHref(listing.addressKey)}>
          Edit
        </Link>
        <DeleteListingButton addressKey={listing.addressKey} address={listing.address} deleted={deleted} />
      </div>
      {children}
    </div>
  );
}
