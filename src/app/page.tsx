import Image from "next/image";
import Link from "next/link";
import { Chip, EventCard, PostCard, Scores, TitleCard } from "@/components/cards";
import { Cover } from "@/components/Cover";
import { Seal } from "@/components/Seal";
import { SealStage } from "@/components/SealStage";
import { Poll } from "@/components/Poll";
import { RateIt } from "@/components/RateIt";
import { getArt } from "@/lib/art";
import { Feed } from "@/components/Feed";
import { getEvents, getPoll, getPosts, getTitles } from "@/lib/content";

function SectionHead({ title, href, link }: { title: string; href?: string; link?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <h2 className="display text-4xl sm:text-6xl">{title}</h2>
      {href && (
        <Link href={href} className="text-link text-lg">
          {link}
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const [art, ranked, posts, events, poll] = await Promise.all([
    getArt(),
    getTitles(),
    getPosts(),
    getEvents(),
    getPoll(),
  ]);
  const featured = ranked.find((t) => art[t.slug]?.banner) ?? ranked.at(0);
  const featuredArt = featured && art[featured.slug];
  const trending = ranked.filter((t) => t.slug !== featured?.slug).slice(0, 6);
  const lead = posts.at(0);
  const restPosts = posts.slice(1);
  const pick = ranked.find((t) => t.channel === "gaming") ?? ranked.at(0);

  return (
    <main>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-14 pt-12 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-20 lg:pt-16">
        <div>
          <h1 className="display text-[clamp(3rem,8vw,6.25rem)]">
            We die together.
            <br />
            <span className="text-peach">We respawn together.</span>
          </h1>
          <p className="mt-7 max-w-xl text-xl leading-relaxed text-dim sm:text-2xl">
            Gaming, anime and tabletop news, scored by the people who actually play it, watch it and
            roll for it.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/ratings" className="btn-main">
              See the ratings
            </Link>
            <Link href="/news" className="btn-soft">
              Read the latest
            </Link>
          </div>
        </div>
        <SealStage className="mx-auto w-full max-w-[24rem] lg:max-w-none">
          <Seal />
        </SealStage>
      </section>

      {featured && (
      <section className="mx-auto max-w-6xl px-5 sm:px-8">
        <Link
          href={`/ratings/${featured.slug}`}
          className={`card lift ch-${featured.channel} relative block overflow-hidden`}
        >
          <Cover
            title={featured.name}
            channel={featured.channel}
            src={featuredArt?.banner}
            sizes="(min-width: 1152px) 1088px, 100vw"
            className="h-56 w-full sm:h-80"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/70 to-transparent" />
          <div className="relative -mt-28 flex flex-wrap items-end justify-between gap-6 p-6 sm:-mt-36 sm:p-10">
            <div className="max-w-2xl">
              <p className="text-dim">Top rated right now</p>
              <h2 className="display mt-1 text-3xl sm:text-5xl">{featured.name}</h2>
              <p className="mt-3 text-lg text-ink">{featured.verdict}</p>
            </div>
            <Scores staff={featured.staff} community={featured.community} size="lg" />
          </div>
        </Link>
      </section>
      )}

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <SectionHead title="High scores" href="/ratings" link="All ratings" />
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6">
          {trending.map((t) => (
            <TitleCard key={t.slug} title={t} art={art[t.slug]} />
          ))}
        </div>
      </section>

      <section id="your-turn" className="mx-auto max-w-6xl scroll-mt-8 px-5 pt-20 sm:px-8">
        <SectionHead title="Your turn" />
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {poll && <Poll poll={poll} />}
          {pick && <RateIt slug={pick.slug} title={pick.name} kind={pick.kind} />}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <SectionHead title="Fresh from the crew" href="/news" link="All news" />
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {lead && <PostCard post={lead} art={lead.artFrom ? art[lead.artFrom] : undefined} large />}
          <div className="grid gap-4">
            {restPosts.slice(0, 4).map((post) => (
              <Link
                key={post.slug}
                href={`/news/${post.slug}`}
                className={`card lift ch-${post.channel} block px-6 py-5`}
              >
                <Chip channel={post.channel} />
                <h3 className="display mt-1 text-xl">{post.title}</h3>
                <p className="mt-1 text-sm text-dim">
                  {post.author}, {post.date}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHead title="People are talking" href="/community" link="Open the feed" />
            <Feed limit={3} />
          </div>
          <aside className="card self-start p-7 lg:mt-24">
            <h3 className="display text-2xl">On Discord</h3>
            <p className="mt-3 leading-relaxed text-dim">
              Voice chat, game night and the watch parties all happen in the server. A live count of
              who is online shows here once the Discord connection is set up.
            </p>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-20 sm:px-8">
        <SectionHead title="Next on the calendar" href="/events" link="All events" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {events.slice(0, 3).map((e) => (
            <EventCard key={e.slug} event={e} />
          ))}
        </div>
      </section>

      <section id="join" className="scroll-mt-8 px-5 pt-20 sm:px-8">
        <div className="card mx-auto grid max-w-6xl items-center gap-10 p-8 sm:p-12 md:grid-cols-[auto_1fr]">
          <Image
            src="/brand/nu-seal.jpg"
            alt="The Nerddom United seal embossed in metal"
            width={650}
            height={650}
            className="mx-auto w-56 rounded-full border-2 border-card-edge sm:w-64"
          />
          <div>
            <h2 className="display text-5xl sm:text-7xl">
              Player two, <span className="text-mint">press start.</span>
            </h2>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-dim">
              This is our own house now. Make an account to rate, vote, comment and save your seat at
              events. Voice chat and game night still happen on Discord.
            </p>
            <Link href="/account" className="btn-main mt-7">
              Create your account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
