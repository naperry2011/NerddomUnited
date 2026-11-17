import { cacheLife } from "next/cache";
import type { Channel } from "./data";

export type Headline = {
  title: string;
  link: string;
  source: string;
  channel: Channel;
  date: string;
  dateLabel: string;
};

type Source = { name: string; channel: Channel; url: string };

// Only outlets whose feed terms were checked. Headline, source and link only:
// article text and images are never copied.
const sources: Source[] = [
  { name: "Anime News Network", channel: "anime", url: "https://www.animenewsnetwork.com/news/rss.xml" },
  { name: "Polygon", channel: "gaming", url: "https://www.polygon.com/feed/" },
  { name: "Wargamer", channel: "tabletop", url: "https://www.wargamer.com/mainrss.xml" },
];

const PER_SOURCE = 4;
const TOTAL = 12;

const named: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

function decode(text: string) {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, num) => String.fromCodePoint(Number(num)))
    .replace(/&([a-z]+);/gi, (m, name) => named[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

function tag(block: string, names: string[]) {
  for (const name of names) {
    const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
    if (m) return decode(m[1]);
  }
  return "";
}

function linkOf(block: string) {
  const text = tag(block, ["link"]);
  if (text) return text;
  const links = block.match(/<link\b[^>]*>/gi) ?? [];
  const pick = links.find((l) => /rel=["']alternate["']/i.test(l)) ?? links.find((l) => !/rel=/i.test(l)) ?? links[0];
  return decode(pick?.match(/href=["']([^"']+)["']/i)?.[1] ?? "");
}

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function parse(xml: string, source: Source): Headline[] {
  const blocks = xml.match(/<(item|entry)\b[\s\S]*?<\/\1>/gi) ?? [];
  const out: Headline[] = [];
  for (const block of blocks) {
    const title = tag(block, ["title"]);
    const link = linkOf(block);
    const when = new Date(tag(block, ["pubDate", "published", "updated", "dc:date"]));
    if (!title || !/^https?:\/\//.test(link) || Number.isNaN(when.getTime())) continue;
    out.push({
      title,
      link,
      source: source.name,
      channel: source.channel,
      date: when.toISOString(),
      dateLabel: dateFormat.format(when),
    });
    if (out.length === PER_SOURCE) break;
  }
  return out;
}

async function load(source: Source): Promise<Headline[]> {
  try {
    const res = await fetch(source.url, {
      headers: { Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml" },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    return parse(await res.text(), source);
  } catch {
    return [];
  }
}

// Refreshed hourly for everyone at once, so outlets see one request an hour
// no matter how many people are reading.
export async function getHeadlines(): Promise<Headline[]> {
  "use cache";
  cacheLife("hours");

  const all = (await Promise.all(sources.map(load))).flat();
  return all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, TOTAL);
}
