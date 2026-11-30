import type { Metadata } from "next";
import { Suspense } from "react";
import { FinancesDashboard } from "./FinancesDashboard";
import "./finances-page.css";

export const metadata: Metadata = { title: "Finances · House Planning" };

export default function FinancesPage({ searchParams }: PageProps<"/finances">) {
  return (
    <main className="finances-page">
      <h1 className="finances-page__title">Finances</h1>
      <Suspense fallback={<p className="finances-page__note">Loading finances…</p>}>
        <FinancesDashboard searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
