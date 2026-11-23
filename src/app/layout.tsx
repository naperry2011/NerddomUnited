import type { Metadata, Viewport } from "next";
import { Caveat, Cormorant_Garamond, Hanken_Grotesk, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { Dialogs } from "@/components/Dialogs";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { WelcomeNudge } from "@/components/WelcomeNudge";

// This face ships in about sixty slices per weight. Preloading fetched all of
// them on a first visit; without it the browser fetches only the slices the
// page's letters need.
const heading = Zen_Maru_Gothic({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["700", "900"],
  preload: false,
});

const hand = Caveat({
  variable: "--font-hand",
  subsets: ["latin"],
});

const body = Hanken_Grotesk({
  variable: "--font-body",
  subsets: ["latin"],
});

const memorial = Cormorant_Garamond({
  variable: "--font-memorial",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["italic"],
});

export const metadata: Metadata = {
  title: "Nerddom United",
  description:
    "Gaming, anime and tabletop news, ratings and events from the Nerddom United community. We die together, we respawn together, nerds for life.",
  appleWebApp: { capable: true, title: "Nerddom", statusBarStyle: "black-translucent" },
  // What a link to the site looks like when it is pasted into Discord or a text.
  metadataBase: new URL("https://www.nerddomunited.com"),
  openGraph: {
    type: "website",
    siteName: "Nerddom United",
    title: "Nerddom United",
    description:
      "A home for people who game, watch anime and roll dice. We die together, we respawn together, nerds for life.",
    url: "/",
    images: [{ url: "/brand/nu-seal.jpg", width: 650, height: 650, alt: "The Nerddom United seal" }],
  },
  twitter: { card: "summary" },
};

export const viewport: Viewport = {
  themeColor: "#2b2439",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${heading.variable} ${body.variable} ${memorial.variable} ${hand.variable} antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden pb-16 sm:pb-0">
        <Dialogs>
          <WelcomeNudge />
          {/* The command center hides the public header, footer and phone nav (see globals.css). */}
          <div className="public-chrome">
            <SiteHeader />
          </div>
          {children}
          <div className="public-chrome">
            <SiteFooter />
            <BottomNav />
          </div>
        </Dialogs>
      </body>
    </html>
  );
}
