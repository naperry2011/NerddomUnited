import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Chip, Scores, TitleCard } from "@/components/cards";
import { Comments } from "@/components/Comments";
import { Cover } from "@/components/Cover";
import { RateIt } from "@/components/RateIt";
import { getArt } from "@/lib/art";
import { getTitle, getTitles } from "@/lib/content";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getTitles()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await getTitle((await params).slug);
  return { title: title ? `${title.name} | Nerddom United` : "Nerddom United" };
}

async function TitlePageContent({ params }: Props) {
  const title = await getTitle((await params).slug);
  if (!title) notFound();

  const [art, titles] = await Promise.all([getArt(), getTitles()]);
  const a = art[title.slug];
  const year = title.year ?? a?.year;
  const facts = [
    title.kind,
    year ? String(year) : null,
    a?.episodes ? `${a.episodes} episodes` : null,
  ].filter(Boolean);
  const similar = titles.filter((t) => t.channel === title.channel && t.slug !== title.slug).slice(0, 4);

  return (
    <main className={`ch-${title.channel}`}>
      {a?.banner && (
        <Cover
          title={title.name}
          channel={title.channel}
          src={a.banner}
          sizes="100vw"
          className="h-40 w-full opacity-60 sm:h-56"
          priority
        />
      )}
      <div className="mx-auto max-w-6xl px-5 pt-10 sm:px-8">
        <Link href="/ratings" className="text-link">
          All ratings
        </Link>

        <div className="mt-6 grid gap-10 md:grid-cols-[16rem_1fr]">
          <Cover
            title={title.name}
            channel={title.channel}
            src={a?.cover}
            sizes="(min-width: 768px) 256px, 60vw"
            className="aspect-[2/3] w-full max-w-64 rounded-2xl"
            priority
          />
          <div>
            <Chip channel={title.channel} />
            <h1 className="display mt-3 text-4xl sm:text-6xl">{title.name}</h1>
            <p className="mt-3 text-dim">{facts.join(", ")}</p>

            <div className="card mt-8 flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
              <Scores staff={title.staff} community={title.community} size="lg" />
              <p className="max-w-xs text-dim">
                {title.community === null
                  ? "No member ratings yet. Be the first."
                  : `${title.votes} member ${title.votes === 1 ? "rating" : "ratings"}. ${
                      Math.abs(title.staff - title.community) < 0.5
                        ? "For once, we agree."
                        : title.staff > title.community
                          ? "We liked it more than you did."
                          : "You liked it more than we did."
                    }`}
              </p>
            </div>

            <section className="mt-10">
              <h2 className="display text-3xl">The Nerddom review</h2>
              <p className="mt-4 max-w-2xl text-2xl leading-snug text-ink">{title.verdict}</p>
              <div className="prose mt-6">
                {title.review.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              <p className="mt-5 text-dim">Reviewed by {title.reviewer}</p>
            </section>

            <div className="mt-10 max-w-xl">
              <RateIt slug={title.slug} title={title.name} kind={title.kind} label="Your score" />
            </div>

            {a?.url && (
              <p className="mt-6 text-sm text-dim">
                Artwork and details from{" "}
                <a href={a.url} className="text-link" rel="noreferrer">
                  {a.source ?? "AniList"}
                </a>
                .
              </p>
            )}
          </div>
        </div>

        <Comments kind="title" target={title.slug} heading="Member takes" />

        <section className="mt-16">
          <h2 className="display text-3xl">More {title.channel === "anime" ? "anime" : "games"}</h2>
          <div className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-4">
            {similar.map((t) => (
              <TitleCard key={t.slug} title={t} art={art[t.slug]} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function TitlePage({ params }: Props) {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <TitlePageContent params={params} />
    </Suspense>
  );
}
