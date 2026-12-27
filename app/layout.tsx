import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Backdrop } from "@/components/Backdrop";
import { Shell } from "@/components/Shell";
import { SITE } from "@/lib/site";
import "./globals.css";

const mona = Mona_Sans({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-mona", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s · Redstocks Technology" },
  description: SITE.description,
  openGraph: { type: "website", siteName: "Redstocks Technology", locale: "en_IN", title: SITE.title, description: SITE.description },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#070d13", colorScheme: "dark" };

const company = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Redstocks Technology",
  alternateName: [SITE.name, SITE.company],
  legalName: SITE.company,
  url: SITE.url,
  logo: `${SITE.url}/icon.png`,
  sameAs: ["https://www.linkedin.com/company/redstocks"],
  description: SITE.description,
  address: { "@type": "PostalAddress", addressLocality: "Delhi", addressCountry: "IN" },
  founder: ["Ambuj Ank Pathak", "Tanush Rawat", "Kanak Gupta"].map((name) => ({ "@type": "Person", name })),
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={mona.variable}>
      <body>
        <Backdrop />
        <Shell>{children}</Shell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(company) }} />
        <Analytics />
      </body>
    </html>
  );
}
