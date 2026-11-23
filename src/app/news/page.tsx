import type { Metadata } from "next";
import { Chip, PostCard } from "@/components/cards";
import { ChannelFilter } from "@/components/ChannelFilter";
import { PageIntro } from "@/components/SiteChrome";
import { getArt } from "@/lib/art";
import { getPosts } from "@/lib/content";
import { getHeadlines } from "@/lib/feeds";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

export const metadata: Metadata = { title: "News | Nerddom United" };

export default async function NewsPage() {
  const [art, headlines, posts] = await Promise.all([getArt(), getHeadlines(), getPosts()]);
  const lead = posts.at(0);
  const rest = posts.slice(1);

  return (
    <main>
      <PageIntro title="News">
        Posts from the crew come first. Headlines from around gaming and anime sit underneath.
      </PageIntro>

      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {lead && <PostCard post={lead} art={lead.artFrom ? art[lead.artFrom] : undefined} large />}

        <div className="mt-12">
          <ChannelFilter
            label="Filter posts"
            channels={["gaming", "anime", "tabletop"]}
            className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            items={rest.map((post) => ({
              key: post.slug,
              channel: post.channel,
              node: <PostCard post={post} art={post.artFrom ? art[post.artFrom] : undefined} />,
            }))}
          />
        </div>

        <section className="mt-16">
          <h2 className="display text-3xl sm:text-4xl">From around the web</h2>
          <p className="mt-3 max-w-2xl text-dim">
            Headlines from other outlets. Each one opens the original article on their site.
          </p>
          {headlines.length === 0 ? (
            <div className="card mt-6 p-8 text-dim">
              <p className="max-w-2xl">No outside headlines could be loaded right now. Check back in a bit.</p>
            </div>
          ) : (
            <ul className="mt-6 grid gap-3 md:grid-cols-2">
              {headlines.map((h) => (
                <li key={h.link}>
                  <a
                    href={h.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`card lift ch-${h.channel} block h-full px-6 py-5`}
                  >
                    <Chip channel={h.channel} />
                    <h3 className="display mt-1 text-xl">{h.title}</h3>
                    <p className="mt-2 text-sm text-dim">
                      {h.source}, {h.dateLabel}
                    </p>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {headlines.some((h) => h.source === "Anime News Network") && (
            <p className="mt-4 text-sm text-dim">
              Anime news provided by{" "}
              <a href="https://www.animenewsnetwork.com" className="text-link" rel="noreferrer">
                Anime News Network
              </a>
              .
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
