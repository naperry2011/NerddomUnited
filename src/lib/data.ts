// Shapes the pages and cards work with. The content itself lives in Supabase:
// see content.ts for what the server loads and the components for member activity.

export type Channel = "gaming" | "anime" | "tabletop" | "offtopic";

export const channelLabel: Record<Channel, string> = {
  gaming: "Gaming",
  anime: "Anime",
  tabletop: "Tabletop",
  offtopic: "Off-topic",
};

export type Post = {
  slug: string;
  channel: Channel;
  title: string;
  blurb: string;
  author: string;
  date: string;
  readMins: number;
  artFrom?: string;
  body: string[];
};

export type Title = {
  slug: string;
  channel: "gaming" | "anime";
  name: string;
  kind: string;
  year?: number;
  staff: number;
  community: number | null;
  votes: number;
  reviewer: string;
  verdict: string;
  review: string[];
  search?: string;
};

export type EventItem = {
  slug: string;
  channel: Channel;
  day: string;
  month: string;
  weekday: string;
  time: string;
  title: string;
  detail: string;
  where: string;
  going: number;
  campaign?: string;
};

export type Campaign = {
  slug: string;
  name: string;
  system: string;
  dm: string;
  schedule: string;
  seats: string;
  pitch: string;
  party: { name: string; role: string; player: string }[];
  log: { session: string; title: string; text: string }[];
};

export type PollInfo = { id: number; question: string; options: string[] };
