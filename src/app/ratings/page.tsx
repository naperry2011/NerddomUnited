import type { Metadata } from "next";
import { TitleCard } from "@/components/cards";
import { ChannelFilter } from "@/components/ChannelFilter";
import { PageIntro } from "@/components/SiteChrome";
import { getArt } from "@/lib/art";
import { getTitles } from "@/lib/content";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

export const metadata: Metadata = { title: "Ratings | Nerddom United" };

export default async function RatingsPage() {
  const [art, titles] = await Promise.all([getArt(), getTitles()]);

  return (
    <main>
      <PageIntro title="Ratings">
        Two numbers on every title. The Nerddom score is ours, the Community score is yours. When
        they disagree, that is the fun part.
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <ChannelFilter
          label="Filter titles"
          channels={["gaming", "anime"]}
          className="mt-6 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4"
          items={titles.map((t) => ({
            key: t.slug,
            channel: t.channel,
            node: <TitleCard title={t} art={art[t.slug]} />,
          }))}
        />
      </div>
    </main>
  );
}
