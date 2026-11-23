import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EventCard } from "@/components/cards";
import { getCampaign, getCampaigns, getEvents } from "@/lib/content";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getCampaigns()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCampaign((await params).slug);
  return { title: c ? `${c.name} | Nerddom United` : "Nerddom United" };
}

async function CampaignPageContent({ params }: Props) {
  const c = await getCampaign((await params).slug);
  if (!c) notFound();
  const sessions = (await getEvents()).filter((e) => e.campaign === c.slug);

  return (
    <main className="ch-tabletop mx-auto max-w-6xl px-5 pt-10 sm:px-8">
      <Link href="/events" className="text-link">
        All events
      </Link>

      <div className="mt-6">
        <span className="chip">{c.system}</span>
      </div>
      <h1 className="display mt-3 text-5xl sm:text-7xl">{c.name}</h1>
      <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink">{c.pitch}</p>

      <dl className="card mt-8 grid gap-6 p-6 sm:grid-cols-3 sm:p-8">
        <div>
          <dt className="text-sm text-dim">Dungeon master</dt>
          <dd className="display mt-1 text-2xl">{c.dm}</dd>
        </div>
        <div>
          <dt className="text-sm text-dim">Schedule</dt>
          <dd className="mt-1 text-lg">{c.schedule}</dd>
        </div>
        <div>
          <dt className="text-sm text-dim">Seats</dt>
          <dd className="mt-1 text-lg font-semibold text-mint">{c.seats}</dd>
        </div>
      </dl>

      <div className="mt-12 grid gap-12 lg:grid-cols-2">
        <section>
          <h2 className="display text-3xl">The party</h2>
          {c.party.length === 0 ? (
            <p className="mt-4 text-dim">
              No fixed party. Whoever shows up plays, and characters are handed out at the table.
            </p>
          ) : (
            <ul className="mt-6 grid gap-3">
              {c.party.map((m) => (
                <li key={m.name} className="card flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="display text-xl">{m.name}</p>
                    <p className="text-dim">{m.role}</p>
                  </div>
                  <p className="text-sm text-dim">Played by {m.player}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="display text-3xl">Session log</h2>
          <ol className="mt-6 grid gap-3">
            {c.log.map((entry) => (
              <li key={entry.session} className="card p-5">
                <p className="text-sm text-dim">{entry.session}</p>
                <p className="display mt-1 text-xl">{entry.title}</p>
                <p className="mt-2 leading-relaxed text-dim">{entry.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {sessions.length > 0 && (
        <section className="mt-14">
          <h2 className="display text-3xl">Next session</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {sessions.map((e) => (
              <EventCard key={e.slug} event={{ ...e, campaign: undefined }} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function CampaignPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <CampaignPageContent params={params} />
    </Suspense>
  );
}
