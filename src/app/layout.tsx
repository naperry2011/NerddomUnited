import type { Metadata, Viewport } from "next";
import { Caveat, Cormorant_Garamond, Hanken_Grotesk, Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { Dialogs } from "@/components/Dialogs";
import { MemberGate } from "@/components/MemberGate";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const heading = Zen_Maru_Gothic({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["700", "900"],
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
          {/* The command center hides the public header, footer and phone nav (see globals.css). */}
          <div className="public-chrome">
            <SiteHeader />
          </div>
          <MemberGate>{children}</MemberGate>
          <div className="public-chrome">
            <SiteFooter />
            <BottomNav />
          </div>
        </Dialogs>
      </body>
    </html>
  );
}
