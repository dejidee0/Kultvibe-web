import { brand } from '@/lib/brand'
import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Barlow_Condensed, Inter } from "next/font/google";
import MotionProvider from "@/components/providers/MotionProvider";
import SentryInit from "@/components/providers/SentryInit";
import { AppProviders } from "@/lib/auth/session";
import "./globals.css";

// Ink fonts: Inter for body text, Barlow Condensed for display headings (site-wide).
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-display",
  display: "swap",
});


const OG_IMAGE = "https://res.cloudinary.com/dioiyb833/image/upload/f_auto,q_auto,w_1200,h_630,c_limit/v1783692874/kult-vibes-OG_m4yjdw.png";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0C0C0D",
};

export const metadata: Metadata = {
  // Resolves generated share images (/og/home, /compete/[id]/opengraph-image…) to absolute URLs.
  metadataBase: new URL("https://www.kultvibe.com"),
  title: brand.siteTitle,
  description: brand.siteDescription,
  openGraph: {
    title: brand.siteTitle,
    description: brand.siteDescription,
    url: "https://www.kultvibe.com",
    siteName: brand.name,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: brand.name }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: brand.siteTitle,
    description: brand.siteDescription,
    images: [OG_IMAGE],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Reading the request makes every page render per request, so each one carries the nonce from
  // middleware.ts in its Content-Security-Policy (Prompt 5, C2).
  await headers();
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${barlowCondensed.variable} bg-ink text-chalk antialiased`}
      >
        <SentryInit />
        <MotionProvider><AppProviders>{children}</AppProviders></MotionProvider>
      </body>
    </html>
  );
}
