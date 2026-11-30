import type { Metadata } from "next";
import { Suspense } from "react";
import { AddListingContent } from "./AddListingContent";
import "./add-page.css";

export const metadata: Metadata = { title: "Add listing · House Planning" };

export default function AddListingPage({ searchParams }: PageProps<"/add">) {
  return (
    <main className="add-page">
      <h1 className="add-page__title">Add a listing</h1>
      <p className="add-page__intro">
        Paste a link and we&apos;ll fill in the address from it. Add the price and details from the listing page.
      </p>
      <Suspense fallback={<p className="add-page__intro">Loading…</p>}>
        <AddListingContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
