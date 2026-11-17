import Link from "next/link";
import type { Art } from "@/lib/anilist";
import { channelLabel, type Channel, type EventItem, type Post, type Title } from "@/lib/data";
import { Cover } from "./Cover";
import { RsvpButton } from "./RsvpButton";

export function Chip({ channel }: { channel: Channel }) {
  return <span className={`chip ch-${channel}`}>{channelLabel[channel]}</span>;
}

export function Scores({ staff, community, size = "md" }: { staff: number; community: number | null; size?: "md" | "lg" }) {
  const num = size === "lg" ? "text-5xl sm:text-6xl" : "text-2xl";
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1">
      <div>
        <dt className="text-sm text-dim">Nerddom</dt>
        <dd className={`score ${num} text-lavender`}>{staff.toFixed(1)}</dd>
      </div>
      <div>
        <dt className="text-sm text-dim">Community</dt>
        <dd className={`score ${num} ${community === null ? "text-dim" : "text-peach"}`}>
          {community === null ? "New" : community.toFixed(1)}
        </dd>
      </div>
    </dl>
  );
}

export function TitleCard({ title, art }: { title: Title; art?: Art }) {
  return (
    <Link href={`/ratings/${title.slug}`} className={`card lift ch-${title.channel} block overflow-hidden`}>
      <Cover
        title={title.name}
        channel={title.channel}
        src={art?.cover}
        sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
        className="aspect-[2/3] w-full"
      />
      <div className="p-4">
        <Chip channel={title.channel} />
        <h3 className="display mt-2 text-lg leading-tight">{title.name}</h3>
        <div className="mt-3">
          <Scores staff={title.staff} community={title.community} />
        </div>
      </div>
    </Link>
  );
}

export function PostCard({ post, art, large }: { post: Post; art?: Art; large?: boolean }) {
  return (
    <Link href={`/news/${post.slug}`} className={`card lift ch-${post.channel} flex h-full flex-col overflow-hidden`}>
      {(art?.banner || art?.cover) && (
        <Cover
          title={post.title}
          channel={post.channel}
          src={art.banner ?? art.cover}
          sizes={large ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 33vw, 100vw"}
          className={large ? "aspect-[16/8] w-full" : "aspect-[16/7] w-full"}
        />
      )}
      <div className="flex flex-1 flex-col p-6">
        <Chip channel={post.channel} />
        <h3 className={`display mt-3 ${large ? "text-3xl sm:text-5xl" : "text-2xl"}`}>{post.title}</h3>
        <p className="mt-3 leading-relaxed text-dim">{post.blurb}</p>
        <p className="mt-auto pt-5 text-sm text-dim">
          {post.author}, {post.date}. {post.readMins} min read
        </p>
      </div>
    </Link>
  );
}

export function EventCard({ event }: { event: EventItem }) {
  return (
    <div className={`card ch-${event.channel} p-6`}>
      <div className="flex items-center gap-4">
        <div
          className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl text-night"
          style={{ background: "var(--ch)" }}
        >
          <span className="score text-4xl leading-none">{event.day}</span>
          <span className="font-semibold">{event.month}</span>
        </div>
        <div>
          <Chip channel={event.channel} />
          <h3 className="display mt-1 text-2xl">{event.title}</h3>
        </div>
      </div>
      <p className="mt-4 text-ink">
        {event.weekday}, {event.time}. {event.where}
      </p>
      <p className="mt-2 text-dim">{event.detail}</p>
      {event.campaign && (
        <p className="mt-2">
          <Link href={`/campaigns/${event.campaign}`} className="text-link">
            About this campaign
          </Link>
        </p>
      )}
      <RsvpButton slug={event.slug} going={event.going} />
    </div>
  );
}
