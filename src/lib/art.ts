import { getAnimeArt, type Art } from "./anilist";
import { getTitles } from "./content";
import { getGameArt } from "./igdb";

export async function getArt(): Promise<Record<string, Art>> {
  const titles = await getTitles();
  const anime = titles.flatMap((t) => (t.channel === "anime" && t.search ? [{ slug: t.slug, search: t.search }] : []));
  const games = titles.flatMap((t) => (t.channel === "gaming" ? [{ slug: t.slug, name: t.name }] : []));
  const [animeArt, gameArt] = await Promise.all([getAnimeArt(anime), getGameArt(games)]);
  return { ...animeArt, ...gameArt };
}
