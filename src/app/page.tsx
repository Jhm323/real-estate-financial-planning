import Link from "next/link";
import { Suspense } from "react";
import { ListingsGrid } from "@/components/ListingsGrid/ListingsGrid";
import "./listings-page.css";

export default function ListingsPage({ searchParams }: PageProps<"/">) {
  return (
    <main className="listings-page">
      <div className="listings-page__header">
        <h1 className="listings-page__title">Listings</h1>
        <Link className="listings-page__add" href="/add">
          + Add listing
        </Link>
      </div>
      <Suspense fallback={<p className="listings-page__loading">Loading listings…</p>}>
        <ListingsGrid searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
