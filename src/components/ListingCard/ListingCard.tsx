import { FavoriteButton } from "@/components/FavoriteButton/FavoriteButton";
import { ListingNote } from "@/components/ListingNote/ListingNote";
import { cardId } from "@/lib/listings/cardId";
import { editHref } from "@/lib/listings/editHref";
import type { ListingView } from "@/lib/listings/sortListings";
import { ListingDetails } from "./ListingDetails";
import { ListingPhoto } from "./ListingPhoto";
import "./ListingCard.css";

export function ListingCard({ listing, verdict, mark }: ListingView) {
  const modifier = verdict.fits ? "listing-card--fits" : "listing-card--misses";

  return (
    <article id={cardId(listing.addressKey)} className={`listing-card ${modifier}`}>
      <div className="listing-card__media">
        <ListingPhoto url={listing.photoUrl} address={listing.address} editHref={editHref(listing.addressKey)} />
        <div className="listing-card__heart">
          <FavoriteButton addressKey={listing.addressKey} address={listing.address} favorite={mark.favorite} />
        </div>
      </div>
      <ListingDetails listing={listing} verdict={verdict} deleted={Boolean(mark.deletedAt)}>
        <ListingNote addressKey={listing.addressKey} note={mark.note} />
      </ListingDetails>
    </article>
  );
}
