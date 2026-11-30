import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/AccountMenu/AccountMenu";
import "./SiteNav.css";

const LINKS = [
  { href: "/", label: "Listings" },
  { href: "/finances", label: "Finances" },
];

export function SiteNav() {
  return (
    <nav className="site-nav" aria-label="Main">
      <span className="site-nav__brand">House Planning</span>
      {LINKS.map((link) => (
        <Link key={link.href} className="site-nav__link" href={link.href}>
          {link.label}
        </Link>
      ))}
      {/* Reads the session cookie, so it streams in separately. */}
      <Suspense fallback={null}>
        <AccountMenu />
      </Suspense>
    </nav>
  );
}
