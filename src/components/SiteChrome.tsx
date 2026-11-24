import { getAnnouncement } from "@/lib/content";
import { gameArtEnabled } from "@/lib/igdb";
import Link from "next/link";
import { AccountButton } from "./AccountButton";
import { AnnouncementBar } from "./AnnouncementBar";
import { Character } from "./Character";
import { FeedbackButton } from "./FeedbackButton";
import { MemberOnly } from "./HomeAudience";

const nav = [
  { href: "/news", label: "News" },
  { href: "/ratings", label: "Ratings" },
  { href: "/events", label: "Events" },
  { href: "/community", label: "Community" },
];

export async function SiteHeader() {
  const announcement = await getAnnouncement();

  return (
    <header className="border-b border-card-edge/60">
      {announcement && <AnnouncementBar key={announcement.id} {...announcement} />}
      <p className="bg-room px-5 py-1.5 text-center text-sm text-dim">
        Test build.
        <MemberOnly>
          <span className="sm:hidden"> News, reviews and events are samples.</span>
          <span className="hidden sm:inline">
            {" "}
            News posts, reviews and events are samples. Accounts and the feed are real. Found a problem? Use Send
            feedback at the bottom of the page.
          </span>
        </MemberOnly>
      </p>
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8 sm:py-4"
      >
        <Link href="/" className="display text-xl sm:text-2xl">
          Nerddom United
        </Link>
        <AccountButton className="sm:order-3" />
        <MemberOnly>
          <ul className="ml-auto hidden gap-1 font-semibold sm:order-2 sm:flex">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-lg px-3 py-2 text-dim transition-colors hover:bg-card hover:text-ink sm:px-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </MemberOnly>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-card-edge">
      {/* Jordan's own character stands with his dedication, and nowhere else on the site. */}
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-x-8 gap-y-4 px-5 pb-4 pt-14 text-center sm:flex-row sm:px-8 sm:text-left">
        <Character who="panda" className="w-36 sm:w-44" />
        <div className="dedication">
          <p className="dedication-name">For Jordan Wright</p>
          <p className="dedication-line">
            Our brother, our friend, and the one who gave Nerddom its symbol. Lost, but never forgotten. Every time
            it lights up, it lights up for him.
          </p>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-dim sm:px-8">
        <p className="display text-xl text-ink">Nerddom United</p>
        <p>We die together, we respawn together, nerds for life.</p>
        <p className="flex w-full flex-wrap items-center gap-x-6 gap-y-2">
          <FeedbackButton />
          <MemberOnly>
            <Link href="/rules" className="text-link">
              House rules
            </Link>
          </MemberOnly>
          {/* Open to everyone: visitors need to read it before they join. */}
          <Link href="/privacy" className="text-link">
            Privacy
          </Link>
        </p>
        <p className="w-full text-sm">
          Anime artwork and details are provided by{" "}
          <a href="https://anilist.co" className="text-link" rel="noreferrer">
            AniList
          </a>
          .
          {gameArtEnabled() && (
            <>
              {" "}
              Game artwork and details are provided by{" "}
              <a href="https://www.igdb.com" className="text-link" rel="noreferrer">
                IGDB
              </a>
              .
            </>
          )}
        </p>
      </div>
    </footer>
  );
}

export function PageIntro({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-8 pt-12 sm:px-8 lg:pt-16">
      <h1 className="display text-5xl sm:text-7xl">{title}</h1>
      {children && <p className="mt-4 max-w-2xl text-lg text-dim">{children}</p>}
    </div>
  );
}
