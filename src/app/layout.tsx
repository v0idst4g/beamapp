import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Caveat, Newsreader } from "next/font/google";
import { CookieConsent } from "@/components/CookieConsent";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import "./globals.css";

// Reading face for large headlines and for the note itself.
const newsreader = Newsreader({
  subsets: ["latin"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-newsreader",
});

// Handwriting, for the few notes written in the margin.
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Beam — a page for each day, and an assistant that reads it",
    template: "%s · Beam",
  },
  description:
    "Beam keeps one page per day: today's note with today's todos beside it, and an assistant that reads both before it answers.",
  openGraph: {
    title: "Beam — a page for each day",
    description:
      "Today's note, today's todos, and an assistant that reads both before it answers.",
    type: "website",
    siteName: SITE_NAME,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
  // The icon is src/app/icon.svg and the share image is
  // src/app/opengraph-image.tsx; Next.js links both automatically.
};

export const viewport: Viewport = {
  themeColor: "#0f0e0c",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The theme script below may add a class before React loads, so the
    // class list on <html> is allowed to differ from what the server sent.
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${newsreader.variable} ${caveat.variable}`}
    >
      <head>
        {/* Night is the default. Apply a saved choice of paper before the
            first paint, so the page never flashes the wrong theme. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("beam_theme")==="paper")document.documentElement.classList.add("paper")}catch(e){}',
          }}
        />
      </head>
      <body className="min-h-screen bg-page font-sans text-text antialiased">
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
