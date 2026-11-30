"use client";

import "./finances-page.css";

export default function FinancesError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <main className="finances-page">
      <h1 className="finances-page__title">Something went wrong</h1>
      <p className="finances-page__note">{error.message || "That change couldn't be saved."}</p>
      <button className="finances-page__retry" type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
