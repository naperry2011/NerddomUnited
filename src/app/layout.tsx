import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Hanken_Grotesk, Sora } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { Dialogs } from "@/components/Dialogs";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const heading = Sora({
  variable: "--font-heading",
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
  themeColor: "#110f20",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${heading.variable} ${body.variable} ${memorial.variable} antialiased`}
    >
      <body className="min-h-screen overflow-x-hidden pb-16 sm:pb-0">
        <Dialogs>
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
