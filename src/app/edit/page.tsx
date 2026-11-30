import type { Metadata } from "next";
import { Suspense } from "react";
import { EditListingContent } from "./EditListingContent";
import "./edit-page.css";

export const metadata: Metadata = { title: "Edit listing · House Planning" };

export default function EditListingPage({ searchParams }: PageProps<"/edit">) {
  return (
    <main className="edit-page">
      <h1 className="edit-page__title">Edit listing</h1>
      <Suspense fallback={<p className="edit-page__intro">Loading…</p>}>
        <EditListingContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
