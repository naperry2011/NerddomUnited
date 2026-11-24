"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { channelLabel, type Channel } from "@/lib/data";
import { isFoundingMember } from "@/lib/founding";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";
import { Feed } from "./Feed";
import { Avatar, useBlocks } from "./social";

type Profile = {
  id: string;
  display_name: string;
  role: string;
  bio: string;
  favorites: string;
  avatar_path: string | null;
  worlds: Channel[] | null;
  created_at: string;
};
type Rating = { score: number; title_slug: string; titles: { name: string } | null };

export function MemberProfile({ id }: { id: string }) {
  const { member } = useMember();
  const { blocked, block, unblock } = useBlocks(member?.id);
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const valid = /^[0-9a-f-]{36}$/i.test(id);

  const shownName = profile?.display_name;
  useEffect(() => {
    if (shownName) document.title = `${shownName} | Nerddom United`;
  }, [shownName]);

  useEffect(() => {
    if (!valid) return;
    let live = true;
    supabase
      .from("profiles")
      .select("id, display_name, role, bio, favorites, avatar_path, worlds, created_at")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (live) setProfile((data as Profile | null) ?? null);
      });
    supabase
      .from("ratings")
      .select("score, title_slug, titles(name)")
      .eq("user_id", id)
      .order("score", { ascending: false })
      .limit(12)
      .then(({ data }) => {
        if (live) setRatings((data as unknown as Rating[] | null) ?? []);
      });
    return () => {
      live = false;
    };
  }, [id, valid]);

  if (valid && profile === undefined) return <p className="text-dim">Loading...</p>;

  if (!valid || !profile)
    return (
      <div>
        <h1 className="display text-4xl">No member here.</h1>
        <p className="mt-3 text-dim">The account may have been removed, or the link is wrong.</p>
      </div>
    );

  const mine = member?.id === profile.id;
  const isBlocked = blocked.has(profile.id);
  const joined = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(profile.created_at),
  );

  return (
    <>
      <header className="flex flex-wrap items-center gap-6">
        <Avatar name={profile.display_name} path={profile.avatar_path} size="lg" />
        <div className="min-w-0">
          <h1 className="display text-4xl sm:text-6xl">{profile.display_name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-4 text-dim">
            {profile.role !== "member" && <span className="chip capitalize">{profile.role}</span>}
            {isFoundingMember(profile.created_at) && <span className="chip ch-offtopic">Founding member</span>}
            Joined {joined}
          </p>
          {!!profile.worlds?.length && (
            <p className="mt-2 flex flex-wrap gap-4">
              {profile.worlds.map((w) => (
                <span key={w} className={`chip ch-${w}`}>
                  {channelLabel[w]}
                </span>
              ))}
            </p>
          )}
        </div>
        <div className="ml-auto">
          {mine ? (
            <Link href="/account" className="btn-soft">
              Edit profile
            </Link>
          ) : (
            member &&
            // Staff cannot be blocked. An old block can still be undone.
            (isBlocked || profile.role === "member") && (
              <button
                type="button"
                className="btn-soft"
                onClick={() => (isBlocked ? unblock(profile.id) : block(profile.id))}
              >
                {isBlocked ? "Unblock" : "Block"}
              </button>
            )
          )}
        </div>
      </header>

      {profile.bio && <p className="mt-6 max-w-2xl whitespace-pre-line text-xl leading-relaxed">{profile.bio}</p>}
      {profile.favorites && (
        <p className="mt-3 max-w-2xl text-dim">
          <span className="font-semibold text-ink">Favorites:</span> {profile.favorites}
        </p>
      )}

      {isBlocked ? (
        <p className="card mt-10 max-w-xl p-6 text-dim">You blocked this member, so their posts are hidden.</p>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[1.6fr_1fr]">
          <section>
            <h2 className="display text-3xl">Posts</h2>
            <Feed userId={profile.id} />
          </section>
          <section>
            <h2 className="display text-3xl">Top ratings</h2>
            {ratings.length === 0 ? (
              <p className="mt-6 text-dim">Nothing rated yet.</p>
            ) : (
              <ul className="mt-6 grid gap-3">
                {ratings.map((r) => (
                  <li key={r.title_slug}>
                    <Link
                      href={`/ratings/${r.title_slug}`}
                      className="card lift flex items-center justify-between gap-4 px-5 py-3"
                    >
                      <span className="font-semibold">{r.titles?.name ?? r.title_slug}</span>
                      <span className="score text-2xl text-mint">{r.score}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
