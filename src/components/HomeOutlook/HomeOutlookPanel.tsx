import Link from "next/link";
import type { BudgetSettings } from "@/lib/budget/types";
import type { HomeOutlook } from "@/lib/finance/homeOutlook";
import type { Listing } from "@/lib/listings/types";
import { OutlookTiles } from "./OutlookTiles";
import { PaymentBreakdown } from "./PaymentBreakdown";
import { PriceForm } from "./PriceForm";
import "./HomeOutlook.css";

interface HomeOutlookPanelProps {
  listing: Listing;
  outlook?: HomeOutlook;
  settings: BudgetSettings;
}

const placeLine = ({ city, state, zip }: Listing) => [city, [state, zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");

export function HomeOutlookPanel({ listing, outlook, settings }: HomeOutlookPanelProps) {
  return (
    <div className="home-outlook">
      <div className="home-outlook__header">
        <div>
          <p className="home-outlook__address">{listing.address}</p>
          <p className="home-outlook__place">{placeLine(listing)}</p>
        </div>
        <div className="home-outlook__links">
          {listing.urls[0] && (
            <a className="home-outlook__link" href={listing.urls[0]} target="_blank" rel="noreferrer">
              View listing
            </a>
          )}
          <Link className="home-outlook__link" href="/finances">
            Clear
          </Link>
        </div>
      </div>
      {/* Keyed so the price box resets when switching homes or prices; defaultValue alone wouldn't. */}
      <PriceForm
        key={`${listing.addressKey}:${outlook?.price ?? ""}`}
        addressKey={listing.addressKey}
        price={outlook?.price ?? listing.price}
      />
      {outlook ? (
        <>
          <OutlookTiles outlook={outlook} settings={settings} />
          <PaymentBreakdown payment={outlook.payment} />
        </>
      ) : (
        <p className="home-outlook__note">This listing has no price yet. Enter one above.</p>
      )}
    </div>
  );
}
