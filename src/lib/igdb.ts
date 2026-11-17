import { cacheLife } from "next/cache";
import type { Art } from "./anilist";

type Image = { image_id?: string; alpha_channel?: boolean; width?: number; height?: number };
type Game = {
  name?: string;
  cover?: Image;
  artworks?: Image[];
  screenshots?: Image[];
  first_release_date?: number;
  genres?: { name?: string }[];
  url?: string;
  total_rating_count?: number;
};

const FIELDS =
  "fields name,cover.image_id,artworks.image_id,artworks.alpha_channel,artworks.width,artworks.height,screenshots.image_id,first_release_date,genres.name,url,total_rating_count;";

const image = (size: string, id: string) => `https://images.igdb.com/igdb/image/upload/t_${size}/${id}.jpg`;

const quote = (name: string) => `"${name.replace(/"/g, '\\"')}"`;

export function gameArtEnabled() {
  return Boolean(process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET);
}

async function getToken(id: string, secret: string) {
  const params = new URLSearchParams({ client_id: id, client_secret: secret, grant_type: "client_credentials" });
  const res = await fetch(`https://id.twitch.tv/oauth2/token?${params}`, { method: "POST" });
  if (!res.ok) throw new Error(`Twitch token request failed with status ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

async function queryGames(id: string, token: string, body: string) {
  const res = await fetch("https://api.igdb.com/v4/games", {
    method: "POST",
    headers: { "Client-ID": id, Authorization: `Bearer ${token}`, Accept: "application/json" },
    body,
  });
  if (!res.ok) throw new Error(`IGDB request failed with status ${res.status}`);
  return (await res.json()) as Game[];
}

function toArt(g: Game): Art {
  // Artworks with transparency are logos, which render as text on a blank slab.
  const scene = g.artworks?.find((a) => !a.alpha_channel && (a.width ?? 0) >= (a.height ?? 0) * 1.5);
  const wide = scene?.image_id ?? g.screenshots?.[0]?.image_id;
  return {
    cover: g.cover?.image_id ? image("cover_big_2x", g.cover.image_id) : undefined,
    banner: wide ? image("1080p", wide) : undefined,
    genres: g.genres?.flatMap((x) => (x.name ? [x.name] : [])),
    year: g.first_release_date ? new Date(g.first_release_date * 1000).getUTCFullYear() : undefined,
    url: g.url,
    source: "IGDB",
  };
}

// Throws on failure so a bad response is never cached for a day. IGDB allows
// 4 requests a second, so this must never run per visitor.
async function fetchGameArt(games: GameTitle[]): Promise<Record<string, Art>> {
  "use cache";
  cacheLife("days");

  const id = process.env.TWITCH_CLIENT_ID!;
  const token = await getToken(id, process.env.TWITCH_CLIENT_SECRET!);

  const exact = await queryGames(
    id,
    token,
    `${FIELDS} where (${games.map((t) => `name = ${quote(t.name)}`).join(" | ")}) & version_parent = null; limit 100;`,
  );

  const art: Record<string, Art> = {};
  for (const t of games) {
    let match: Game | undefined = exact
      .filter((g) => g.name?.toLowerCase() === t.name.toLowerCase() && g.cover?.image_id)
      .sort((a, b) => (b.total_rating_count ?? 0) - (a.total_rating_count ?? 0))[0];
    if (!match) {
      await new Promise((r) => setTimeout(r, 300));
      match = (
        await queryGames(id, token, `${FIELDS} search ${quote(t.name)}; where version_parent = null; limit 5;`)
      ).find((g) => g.cover?.image_id);
    }
    if (match) art[t.slug] = toArt(match);
  }
  return art;
}

type GameTitle = { slug: string; name: string };

export async function getGameArt(games: GameTitle[]): Promise<Record<string, Art>> {
  if (!gameArtEnabled() || games.length === 0) return {};
  try {
    return await fetchGameArt(games);
  } catch (err) {
    console.error("Game art unavailable:", err);
    return {};
  }
}
