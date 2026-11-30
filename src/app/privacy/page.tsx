import type { Metadata } from "next";
import { z } from "zod";
import "./privacy-page.css";

export const metadata: Metadata = { title: "Privacy · House Planning" };

/** Set PRIVACY_CONTACT_EMAIL to show a contact address; Google's app review asks for one. */
function contactEmail(): string | undefined {
  const parsed = z.string().trim().email().safeParse(process.env.PRIVACY_CONTACT_EMAIL);
  return parsed.success ? parsed.data : undefined;
}

function Contact() {
  const email = contactEmail();
  if (!email) return <>Questions: contact the person who invited you.</>;
  return (
    <>
      Questions:{" "}
      <a className="privacy-page__link" href={`mailto:${email}`}>
        {email}
      </a>
      .
    </>
  );
}

/** Public page (no login) required by Google for the Gmail read-only permission. */
export default function PrivacyPage() {
  return (
    <main className="privacy-page">
      <h1 className="privacy-page__title">Privacy policy</h1>
      <p className="privacy-page__updated">Last updated November 30, 2026</p>

      <p>
        House Planning is a private tool for one household to track homes for sale and plan its budget. It is
        not offered to the public, and only invited accounts can sign in.
      </p>

      <h2 className="privacy-page__heading">Gmail access</h2>
      <p>
        With permission, the app reads (but never sends, changes or deletes) email in the owner&apos;s Gmail
        account, and only messages matching a search for real estate listing alerts. It extracts home details
        such as address, price, bedrooms and photo links. Email content is not stored beyond those listing
        details.
      </p>

      <h2 className="privacy-page__heading">What is stored</h2>
      <p>
        Listing details, notes and favorites, and the household budget are stored in a private database
        (Supabase). Addresses are sent to the US Census Bureau geocoder to place homes on a map.
      </p>

      <h2 className="privacy-page__heading">Sharing</h2>
      <p>This data is not sold, shared or used for advertising. Only invited accounts can see it.</p>

      <h2 className="privacy-page__heading">Removing access</h2>
      <p>
        Gmail access can be revoked any time at{" "}
        <a className="privacy-page__link" href="https://myaccount.google.com/permissions">
          myaccount.google.com/permissions
        </a>
        . <Contact />
      </p>
    </main>
  );
}
