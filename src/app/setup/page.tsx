import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { missingSettings } from "@/lib/setup/requiredSettings";
import "./setup-page.css";

export const metadata: Metadata = { title: "Finish setup · House Planning" };

/** Read per request, so adding settings and restarting takes effect without a rebuild. */
async function SetupSteps() {
  await connection();
  const missing = missingSettings();
  if (missing.length === 0) redirect("/");

  return (
    <>
      <p className="setup-page__intro">These settings are missing:</p>
      <ul className="setup-page__list">
        {missing.map((setting) => (
          <li key={setting.name} className="setup-page__item">
            <code className="setup-page__name">{setting.name}</code>
            <span className="setup-page__description">{setting.description}</span>
          </li>
        ))}
      </ul>
      <ol className="setup-page__steps">
        <li>
          Copy <code>.env.example</code> to <code>.env.local</code> and fill in the values above.
        </li>
        <li>
          Run <code>npm run db:migrate</code> to create the tables.
        </li>
        <li>
          Restart <code>npm run dev</code>. On Vercel, add them under Settings → Environment Variables and redeploy.
        </li>
      </ol>
      <p className="setup-page__intro">The README has the full setup, including Gmail and the daily sync.</p>
    </>
  );
}

export default function SetupPage() {
  return (
    <main className="setup-page">
      <h1 className="setup-page__title">Finish setting up</h1>
      <Suspense fallback={null}>
        <SetupSteps />
      </Suspense>
    </main>
  );
}
