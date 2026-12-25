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
    images: [
      {
        url: "/brand/reddrizzle-logo.webp",
        width: 2000,
        height: 2000,
        alt: "RedDrizzle Tech",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RedDrizzle Tech",
    description: "Building digital experiences that grow businesses.",
    images: ["/brand/reddrizzle-logo.webp"],
  },
  icons: {
    icon: [{ url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" }],
    apple: [{ url: "/brand/apple-icon.png", sizes: "180x180", type: "image/png" }],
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
    logo: `${siteUrl}/brand/reddrizzle-logo.webp`,
    image: `${siteUrl}/brand/reddrizzle-logo.webp`,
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
