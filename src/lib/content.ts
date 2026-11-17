import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";
import type { Campaign, Channel, EventItem, PollInfo, Post, Title } from "./data";

// Staff-published content, read on the server with the publishable key and
// cached for a few minutes. Member activity (ratings, votes, comments, RSVPs,
// threads) is loaded live in the browser by the components that show it.
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

const eastern = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", ...options });

async function fetchPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");

  const { data, error } = await db
    .from("posts")
    .select("slug, channel, title, blurb, author_name, published_at, read_mins, art_from, body")
    .eq("published", true)
    .order("published_at", { ascending: false });
  if (error) throw new Error(error.message);

  const date = eastern({ month: "short", day: "numeric" });
  return data.map((p) => ({
    slug: p.slug,
    channel: p.channel as Channel,
    title: p.title,
    blurb: p.blurb,
    author: p.author_name,
    date: date.format(new Date(p.published_at)),
    readMins: p.read_mins,
    artFrom: p.art_from ?? undefined,
    body: p.body,
  }));
}

async function fetchTitles(): Promise<Title[]> {
  "use cache";
  cacheLife("minutes");

  const [titles, scores] = await Promise.all([
    db
      .from("titles")
      .select("slug, channel, name, kind, year, search, staff_score, reviewer, verdict, review")
      .eq("published", true)
      .order("staff_score", { ascending: false }),
    db.from("title_scores").select("title_slug, community, votes"),
  ]);
  if (titles.error) throw new Error(titles.error.message);
  if (scores.error) throw new Error(scores.error.message);

  const bySlug = new Map(scores.data.map((s) => [s.title_slug as string, s]));
  return titles.data.map((t) => {
    const score = bySlug.get(t.slug);
    return {
      slug: t.slug,
      channel: t.channel as Title["channel"],
      name: t.name,
      kind: t.kind,
      year: t.year ?? undefined,
      search: t.search ?? undefined,
      staff: Number(t.staff_score),
      community: score ? Number(score.community) : null,
      votes: score?.votes ?? 0,
      reviewer: t.reviewer,
      verdict: t.verdict,
      review: t.review,
    };
  });
}

async function fetchEvents(): Promise<EventItem[]> {
  "use cache";
  cacheLife("minutes");

  const since = new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString();
  const [events, going] = await Promise.all([
    db
      .from("events")
      .select("slug, channel, starts_at, title, detail, location, campaign_slug")
      .eq("published", true)
      .gte("starts_at", since)
      .order("starts_at"),
    db.from("event_going").select("event_slug, going"),
  ]);
  if (events.error) throw new Error(events.error.message);
  if (going.error) throw new Error(going.error.message);

  const counts = new Map(going.data.map((g) => [g.event_slug as string, g.going as number]));
  const day = eastern({ day: "numeric" });
  const month = eastern({ month: "short" });
  const weekday = eastern({ weekday: "long" });
  const time = eastern({ hour: "numeric", minute: "2-digit" });

  return events.data.map((e) => {
    const at = new Date(e.starts_at);
    return {
      slug: e.slug,
      channel: e.channel as Channel,
      day: day.format(at),
      month: month.format(at),
      weekday: weekday.format(at),
      time: `${time.format(at).replace(":00", "")} Eastern`,
      title: e.title,
      detail: e.detail,
      where: e.location,
      going: counts.get(e.slug) ?? 0,
      campaign: e.campaign_slug ?? undefined,
    };
  });
}

async function fetchCampaigns(): Promise<Campaign[]> {
  "use cache";
  cacheLife("minutes");

  const { data, error } = await db
    .from("campaigns")
    .select("slug, name, system, dm, schedule, seats, pitch, party, log")
    .order("created_at");
  if (error) throw new Error(error.message);
  return data as Campaign[];
}

async function fetchPoll(): Promise<PollInfo | null> {
  "use cache";
  cacheLife("minutes");

  const { data, error } = await db
    .from("polls")
    .select("id, question, options")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  return (data[0] as PollInfo | undefined) ?? null;
}

export type Pulse = { members: number; postsThisWeek: number; next: { title: string; when: string } | null };
export type Face = { id: string; name: string; avatar: string | null };

function until(iso: string) {
  const hours = (new Date(iso).getTime() - Date.now()) / 3600000;
  if (hours < 1) return "starting now";
  if (hours < 24) return `in ${Math.round(hours)} ${Math.round(hours) === 1 ? "hour" : "hours"}`;
  const days = Math.round(hours / 24);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

async function fetchPulse(): Promise<Pulse> {
  "use cache";
  cacheLife("minutes");

  const now = Date.now();
  const [members, posts, next] = await Promise.all([
    db.from("profiles").select("id", { count: "exact", head: true }),
    db
      .from("threads")
      .select("id", { count: "exact", head: true })
      .gte("created_at", new Date(now - 7 * 24 * 3600000).toISOString()),
    db
      .from("events")
      .select("title, starts_at")
      .eq("published", true)
      .gte("starts_at", new Date(now).toISOString())
      .order("starts_at")
      .limit(1),
  ]);
  if (members.error) throw new Error(members.error.message);
  if (posts.error) throw new Error(posts.error.message);
  if (next.error) throw new Error(next.error.message);

  const event = next.data[0];
  return {
    members: members.count ?? 0,
    postsThisWeek: posts.count ?? 0,
    next: event ? { title: event.title, when: until(event.starts_at) } : null,
  };
}

async function fetchNewFaces(): Promise<Face[]> {
  "use cache";
  cacheLife("minutes");

  const { data, error } = await db
    .from("profiles")
    .select("id, display_name, avatar_path")
    .order("created_at", { ascending: false })
    .limit(8);
  if (error) throw new Error(error.message);
  return data.map((p) => ({ id: p.id, name: p.display_name, avatar: p.avatar_path }));
}

export type Announcement = { id: number; body: string; link: string | null };

async function fetchAnnouncement(): Promise<Announcement | null> {
  "use cache";
  cacheLife("minutes");

  const { data, error } = await db
    .from("announcements")
    .select("id, body, link")
    .eq("active", true)
    .order("created_at", { ascending: false })
    .limit(1);
  // This runs for every page, so a failure here must never take the site down.
  if (error) return null;
  return (data[0] as Announcement | undefined) ?? null;
}

// Failures are thrown inside the cached loaders so they are never cached, and
// caught here so a database outage shows empty sections instead of an error page.
async function safe<T>(load: () => Promise<T>, fallback: T, what: string): Promise<T> {
  try {
    return await load();
  } catch (err) {
    console.error(`${what} unavailable:`, err);
    return fallback;
  }
}

export const getPosts = () => safe(fetchPosts, [], "Posts");
export const getTitles = () => safe(fetchTitles, [], "Titles");
export const getEvents = () => safe(fetchEvents, [], "Events");
export const getCampaigns = () => safe(fetchCampaigns, [], "Campaigns");
export const getPoll = () => safe(fetchPoll, null, "Poll");
export const getPulse = () => safe(fetchPulse, { members: 0, postsThisWeek: 0, next: null }, "Pulse");
export const getNewFaces = () => safe(fetchNewFaces, [], "New faces");
export const getAnnouncement = () => safe(fetchAnnouncement, null, "Announcement");

export const getPost = async (slug: string) => (await getPosts()).find((p) => p.slug === slug);
export const getTitle = async (slug: string) => (await getTitles()).find((t) => t.slug === slug);
export const getCampaign = async (slug: string) => (await getCampaigns()).find((c) => c.slug === slug);
