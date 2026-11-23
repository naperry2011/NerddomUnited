import type { Metadata } from "next";
import Link from "next/link";
import { EventCard } from "@/components/cards";
import { ChannelFilter } from "@/components/ChannelFilter";
import { PageIntro } from "@/components/SiteChrome";
import { getCampaigns, getEvents } from "@/lib/content";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

export const metadata: Metadata = { title: "Events | Nerddom United" };

export default async function EventsPage() {
  const [events, campaigns] = await Promise.all([getEvents(), getCampaigns()]);

  return (
    <main>
      <PageIntro title="Events">
        Game nights, watch parties and tabletop sessions. Everything runs on Discord unless it says
        otherwise.
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ChannelFilter
          label="Filter events"
          channels={["gaming", "anime", "tabletop"]}
          className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
          items={events.map((e) => ({ key: e.slug, channel: e.channel, node: <EventCard event={e} /> }))}
        />

        <section className="mt-16">
          <h2 className="display text-3xl sm:text-5xl">Tabletop campaigns</h2>
          <p className="mt-3 max-w-2xl text-lg text-dim">
            Ongoing games you can follow or join. Each table has its own page with the party and a
            session log.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {campaigns.map((c) => (
              <Link key={c.slug} href={`/campaigns/${c.slug}`} className="card lift ch-tabletop block p-7">
                <p className="chip ch-tabletop">{c.system}</p>
                <h3 className="display mt-2 text-3xl">{c.name}</h3>
                <p className="mt-3 leading-relaxed text-dim">{c.pitch}</p>
                <p className="mt-5 text-ink">{c.schedule}</p>
                <p className="mt-1 font-semibold text-mint">{c.seats}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
