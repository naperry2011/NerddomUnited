import Image from "next/image";
import Link from "next/link";
import { Chip, EventCard, PostCard, Scores, TitleCard } from "@/components/cards";
import { Cover } from "@/components/Cover";
import { Feed } from "@/components/Feed";
import { HeroActions, MemberWelcome, VisitorOnly } from "@/components/HomeAudience";
import { Poll } from "@/components/Poll";
import { RateIt } from "@/components/RateIt";
import { Seal } from "@/components/Seal";
import { SealStage } from "@/components/SealStage";
import { Character } from "@/components/Character";
import { Avatar } from "@/components/social";
import { getArt } from "@/lib/art";
import { getEvents, getNewFaces, getPoll, getPosts, getPulse, getTitles } from "@/lib/content";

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
  const [art, ranked, posts, events, poll, pulse, faces] = await Promise.all([
    getArt(),
    getTitles(),
    getPosts(),
    getEvents(),
    getPoll(),
    getPulse(),
    getNewFaces(),
  ]);
  const featured = ranked.find((t) => art[t.slug]?.banner) ?? ranked.at(0);
  const featuredArt = featured && art[featured.slug];
  const trending = ranked.filter((t) => t.slug !== featured?.slug).slice(0, 6);
  const lead = posts.at(0);
  const restPosts = posts.slice(1);
  const pick = ranked.find((t) => t.channel === "gaming") ?? ranked.at(0);

  // Only numbers worth showing: a pulse reading "1 member" helps nobody.
  const counts = [
    pulse.members >= 5 ? `${pulse.members} members` : null,
    pulse.postsThisWeek >= 1
      ? `${pulse.postsThisWeek} ${pulse.postsThisWeek === 1 ? "post" : "posts"} this week`
      : null,
  ].filter((s) => s !== null);

  return (
    <main>
      <div className="dusk">
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-24 pt-12 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pb-28 lg:pt-16">
        <div>
          <h1 className="display text-[clamp(3rem,8vw,6.25rem)]">
            We die together.
            <br />
            <span className="text-butter">We respawn together.</span>
          </h1>
          <p className="mt-7 max-w-xl text-xl leading-relaxed text-ink/85 sm:text-2xl">
            A home for people who game, watch anime and roll dice. Our own feed, our own scores, our own game nights.
            No ads, no algorithm.
          </p>
          <HeroActions />
          {(pulse.next || counts.length > 0) && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {pulse.next && (
                <Link href="/events" className="card lift flex flex-wrap items-baseline gap-x-2 px-4 py-2.5">
                  <span className="text-sm text-dim">Next up</span>
                  <span className="font-semibold">{pulse.next.title}</span>
                  <span className="text-sm text-peach">{pulse.next.when}</span>
                </Link>
              )}
              {counts.map((c) => (
                <span key={c} className="rounded-xl border border-card-edge px-4 py-2.5 text-dim">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
        <SealStage className="mx-auto w-full max-w-[24rem] lg:max-w-none">
          <Seal />
        </SealStage>
      </section>
      </div>

      <div className="-mt-12">
        <MemberWelcome />
      </div>

      {faces.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-12 pt-14 sm:px-8">
          <h2 className="chip !text-2xl">Just joined. Say hi.</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {faces.map((f) => (
              <li key={f.id}>
                <Link href={`/members/${f.id}`} className="card lift flex items-center gap-3 py-2 pl-2 pr-4">
                  <Avatar name={f.name} path={f.avatar} />
                  <span className="font-semibold">{f.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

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
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHead title="People are talking" href="/community" link="Open the feed" />
            <Feed limit={3} />
          </div>
          <aside className="card self-start overflow-hidden lg:mt-24">
            <div className="flex items-end justify-center gap-1 px-6 pt-6">
              <Character who="captain" className="w-1/3" />
              <Character who="cat" className="w-1/4" />
              <Character who="wolf" className="w-1/3" />
            </div>
            <div className="p-7 pt-4">
            <p className="chip">The crew</p>
            <h3 className="display mt-1 text-2xl">On Discord</h3>
            <p className="mt-3 leading-relaxed text-dim">
              Voice chat, game night and the watch parties all happen in the server. A live count of
              who is online shows here once the Discord connection is set up.
            </p>
            </div>
          </aside>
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
        <SectionHead title="High scores" href="/ratings" link="All ratings" />
        <div className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6">
          {trending.map((t) => (
            <TitleCard key={t.slug} title={t} art={art[t.slug]} />
          ))}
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
        <SectionHead title="Next on the calendar" href="/events" link="All events" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {events.slice(0, 3).map((e) => (
            <EventCard key={e.slug} event={e} />
          ))}
        </div>
      </section>

      <VisitorOnly>
        {/* Draft wording for Perry to edit. */}
        <section className="mx-auto max-w-3xl px-5 pt-24 sm:px-8">
          <h2 className="display text-4xl sm:text-5xl">Why we built this</h2>
          <div className="prose mt-6">
            <p>
              Nerddom United started as a Facebook group, and it outgrew the place. We wanted somewhere that belongs
              to us: no ads wedged between our posts, no algorithm deciding who sees what, and nobody&apos;s rules but
              our own.
            </p>
            <p>
              So we built it. Rate what you play and watch. Argue about it. Find a squad, find a table, show up on
              game night. Post the clip, the screenshot, the character sheet.
            </p>
            <p>
              If something here could be better, tell me and we will make it better. This is your house too.
            </p>
          </div>
          <p className="display mt-6 text-2xl">Perry</p>
        </section>

        <section id="join" className="scroll-mt-8 px-5 pt-16 sm:px-8">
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
                Make an account to post, rate, vote and save your seat at events. It takes a minute, and the crew
                will know you walked in.
              </p>
              <Link href="/account" className="btn-main mt-7">
                Create your account
              </Link>
            </div>
          </div>
        </section>
      </VisitorOnly>
    </main>
  );
}
