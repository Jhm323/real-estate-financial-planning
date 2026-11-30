import Link from "next/link";
import { toolbarHref } from "@/components/ListingsToolbar/toolbarHref";
import type { ListingQuery } from "@/lib/listings/listingQuery";
import "./ListingsTabs.css";

interface ListingsTabsProps {
  query: ListingQuery;
  counts: { active: number; deleted: number };
}

/** Switches between the main list and Deleted, keeping the sort. Filters reset per tab. */
export function ListingsTabs({ query, counts }: ListingsTabsProps) {
  const base: ListingQuery = { sort: query.sort, heartedOnly: false, showMap: query.showMap };
  const tabs = [
    { label: "Listings", count: counts.active, href: toolbarHref(base), current: !query.showDeleted },
    { label: "Deleted", count: counts.deleted, href: toolbarHref({ ...base, showDeleted: true }), current: Boolean(query.showDeleted) },
  ];

  return (
    <nav className="listings-tabs" aria-label="Listings or deleted">
      {tabs.map((tab) => (
        <Link
          key={tab.label}
          href={tab.href}
          className={tab.current ? "listings-tabs__tab listings-tabs__tab--current" : "listings-tabs__tab"}
          aria-current={tab.current ? "page" : undefined}
          scroll={false}
        >
          {tab.label} <span className="listings-tabs__count">{tab.count}</span>
        </Link>
      ))}
    </nav>
  );
}
