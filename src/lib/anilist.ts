import { cacheLife } from "next/cache";

export type Art = {
  cover?: string;
  banner?: string;
  episodes?: number;
  genres?: string[];
  year?: number;
  url?: string;
  source?: "AniList" | "IGDB";
};

type Media = {
  coverImage?: { extraLarge?: string };
  bannerImage?: string;
  episodes?: number;
  genres?: string[];
  seasonYear?: number;
  siteUrl?: string;
} | null;

const FIELDS = "coverImage { extraLarge } bannerImage episodes genres seasonYear siteUrl";

// One request for every anime on the site, cached for a day per list of titles. AniList's limit
// is per minute, so this must never run per visitor.
export async function getAnimeArt(anime: { slug: string; search: string }[]): Promise<Record<string, Art>> {
  "use cache";
  cacheLife("days");

  if (anime.length === 0) return {};
  const query = `query { ${anime
    .map(
      (t, i) =>
        `t${i}: Media(search: ${JSON.stringify(t.search)}, type: ANIME, sort: POPULARITY_DESC) { ${FIELDS} }`,
    )
    .join(" ")} }`;

  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) return {};
    const json = (await res.json()) as { data?: Record<string, Media> };

    const art: Record<string, Art> = {};
    anime.forEach((t, i) => {
      const m = json.data?.[`t${i}`];
      if (!m) return;
      art[t.slug] = {
        cover: m.coverImage?.extraLarge,
        banner: m.bannerImage ?? undefined,
        episodes: m.episodes ?? undefined,
        genres: m.genres,
        year: m.seasonYear ?? undefined,
        url: m.siteUrl,
        source: "AniList",
      };
    });
    return art;
  } catch {
    return {};
  }
}
