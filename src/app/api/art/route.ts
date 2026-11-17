import { getArt } from "@/lib/art";

// Cover art for every rated title, for the phone app.
//
// The website fetches game art with a private Twitch key. The app must never
// hold that key, so it asks the website instead. Everything returned here is
// already public on the ratings pages. Cached with the same lifetime as the
// pages themselves.
export async function GET() {
  const art = await getArt();
  const slim = Object.fromEntries(
    Object.entries(art).map(([slug, a]) => [
      slug,
      {
        cover: a.cover ?? null,
        banner: a.banner ?? null,
        episodes: a.episodes ?? null,
        source: a.source ?? "AniList",
        url: a.url ?? null,
      },
    ]),
  );
  return Response.json(slim, {
    headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" },
  });
}
