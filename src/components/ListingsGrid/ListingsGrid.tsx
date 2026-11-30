import { ListingCard } from "@/components/ListingCard/ListingCard";
import { ListingsMap } from "@/components/ListingsMap/ListingsMap";
import { ListingsTabs } from "@/components/ListingsTabs/ListingsTabs";
import { ListingsToolbar } from "@/components/ListingsToolbar/ListingsToolbar";
import { parseListingQuery } from "@/lib/listings/listingQuery";
import { getListingsPage } from "@/lib/listings/listingsPage";
import { mapPins } from "@/lib/map/mapPins";
import "./ListingsGrid.css";

interface ListingsGridProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function EmptyTab({ deleted }: { deleted: boolean }) {
  return (
    <p className="listings-grid__empty">
      {deleted ? "No deleted listings. Deleted homes land here and can be restored." : "Every listing is in Deleted."}
    </p>
  );
}

export async function ListingsGrid({ searchParams }: ListingsGridProps) {
  const query = parseListingQuery(await searchParams);
  const { views, total, counts, cities } = await getListingsPage(query);
  const deletedTab = Boolean(query.showDeleted);

  if (counts.active + counts.deleted === 0) {
    return (
      <p className="listings-grid__empty">
        No listings yet. Run <code>npm run listings:sync</code> to pull them from your email.
      </p>
    );
  }

  // The map is for homes we're still considering.
  const pins = deletedTab ? [] : mapPins(views);
  const unplaced = views.length - pins.length;

  return (
    <>
      <ListingsTabs query={query} counts={counts} />
      {total === 0 ? (
        <EmptyTab deleted={deletedTab} />
      ) : (
        <ListingsToolbar query={query} cities={cities} shown={views.length} total={total} />
      )}
      {query.showMap && pins.length > 0 && <ListingsMap pins={pins} />}
      {query.showMap && !deletedTab && unplaced > 0 && (
        <p className="listings-grid__note">
          {unplaced} of {views.length} homes aren&apos;t on the map yet. Run <code>npm run listings:geocode</code>.
        </p>
      )}
      {total > 0 && views.length === 0 ? (
        <p className="listings-grid__empty">No homes match these filters.</p>
      ) : (
        <div className="listings-grid">
          {views.map((view) => (
            <ListingCard key={view.listing.addressKey} {...view} />
          ))}
        </div>
      )}
    </>
  );
}
