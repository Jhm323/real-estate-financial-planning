"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { ListingQuery } from "@/lib/listings/listingQuery";
import { SORT_OPTIONS, type SortKey } from "@/lib/listings/sortListings";
import { toolbarHref } from "./toolbarHref";
import "./ListingsToolbar.css";

interface ListingsToolbarProps {
  query: ListingQuery;
  cities: string[];
  shown: number;
  total: number;
}

export function ListingsToolbar({ query, cities, shown, total }: ListingsToolbarProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const update = (changes: Partial<ListingQuery>) =>
    startTransition(() => router.replace(toolbarHref({ ...query, ...changes }), { scroll: false }));

  const filtered = Boolean(query.city) || query.heartedOnly;
  const className = pending ? "listings-toolbar listings-toolbar--pending" : "listings-toolbar";

  return (
    <div className={className} role="toolbar" aria-label="Sort and filter listings">
      <label className="listings-toolbar__field">
        <span className="listings-toolbar__label">Sort</span>
        <select
          className="listings-toolbar__select"
          value={query.sort}
          onChange={(event) => update({ sort: event.target.value as SortKey })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className="listings-toolbar__field">
        <span className="listings-toolbar__label">City</span>
        <select
          className="listings-toolbar__select"
          value={query.city ?? ""}
          onChange={(event) => update({ city: event.target.value || undefined })}
        >
          <option value="">All cities</option>
          {cities.map((city) => (
            <option key={city} value={city.toLowerCase()}>
              {city}
            </option>
          ))}
        </select>
      </label>

      <label className="listings-toolbar__check">
        <input
          type="checkbox"
          checked={query.heartedOnly}
          onChange={(event) => update({ heartedOnly: event.target.checked })}
        />
        <span>♥ Hearted only</span>
      </label>

      <label className="listings-toolbar__check">
        <input
          type="checkbox"
          checked={query.showMap}
          onChange={(event) => update({ showMap: event.target.checked })}
        />
        <span>Map</span>
      </label>

      <span className="listings-toolbar__count" aria-live="polite">
        {filtered ? `${shown} of ${total} homes` : `${total} homes`}
      </span>

      {filtered && (
        <button
          className="listings-toolbar__clear"
          type="button"
          onClick={() => update({ city: undefined, heartedOnly: false })}
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
