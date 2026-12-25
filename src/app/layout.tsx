import type { Metadata } from "next";
import "@fontsource/fraunces/600.css";
import "@fontsource/fraunces/700.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
import { getSiteUrl } from "@/lib/env";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RedDrizzle Tech — Websites that grow businesses",
    template: "%s · RedDrizzle Tech",
  },
  description:
    "RedDrizzle Tech builds modern websites for individuals, startups, and businesses. Based in Pune, Maharashtra, India.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "RedDrizzle Tech",
    title: "RedDrizzle Tech",
    description:
      "Building digital experiences that grow businesses. Web design & development in Pune.",
  },
  twitter: {
    card: "summary_large_image",
    title: "RedDrizzle Tech",
    description: "Building digital experiences that grow businesses.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "RedDrizzle Tech",
    url: siteUrl,
    description: "We build websites that grow businesses online.",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Pune",
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    sameAs: ["https://instagram.com/reddrizzle_tech"],
  };

  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col font-sans">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
