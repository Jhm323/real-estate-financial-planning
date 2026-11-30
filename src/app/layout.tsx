import type { Metadata } from "next";
import { SiteNav } from "@/components/SiteNav/SiteNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "House Planning",
  description: "Listings and finances for our house hunt",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteNav />
        {children}
      </body>
    </html>
  );
}
