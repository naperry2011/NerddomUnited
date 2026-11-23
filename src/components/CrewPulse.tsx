"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";
import { Avatar } from "./social";

type Face = { id: string; name: string; avatar: string | null };
type Pulse = { members: number; postsThisWeek: number; faces: Face[] };

// Who is here and how busy it is. Read in the browser as the signed-in member,
// because none of this is visible without an account.
export function CrewPulse({ next }: { next: { title: string; when: string } | null }) {
  const { member } = useMember();
  const memberId = member?.id;
  const [pulse, setPulse] = useState<Pulse | null>(null);

  useEffect(() => {
    if (!memberId) return;
    let live = true;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("threads").select("id", { count: "exact", head: true }).gte("created_at", weekAgo.toISOString()),
      supabase
        .from("profiles")
        .select("id, display_name, avatar_path")
        .order("created_at", { ascending: false })
        .limit(8),
    ]).then(([members, posts, faces]) => {
      if (!live) return;
      setPulse({
        members: members.count ?? 0,
        postsThisWeek: posts.count ?? 0,
        faces: (faces.data ?? []).map((p) => ({ id: p.id, name: p.display_name, avatar: p.avatar_path })),
      });
    });
    return () => {
      live = false;
    };
  }, [memberId]);

  if (!member) return null;

  // Only numbers worth showing: a pulse reading "1 member" helps nobody.
  const counts = [
    pulse && pulse.members >= 5 ? `${pulse.members} members` : null,
    pulse && pulse.postsThisWeek >= 1
      ? `${pulse.postsThisWeek} ${pulse.postsThisWeek === 1 ? "post" : "posts"} this week`
      : null,
  ].filter((s) => s !== null);
  const faces = pulse?.faces ?? [];

  if (!next && counts.length === 0 && faces.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-5 pb-12 pt-4 sm:px-8">
      {(next || counts.length > 0) && (
        <div className="flex flex-wrap items-center gap-3">
          {next && (
            <Link href="/events" className="card lift flex flex-wrap items-baseline gap-x-2 px-4 py-2.5">
              <span className="text-sm text-dim">Next up</span>
              <span className="font-semibold">{next.title}</span>
              <span className="text-sm text-peach">{next.when}</span>
            </Link>
          )}
          {counts.map((c) => (
            <span key={c} className="rounded-xl border border-card-edge px-4 py-2.5 text-dim">
              {c}
            </span>
          ))}
        </div>
      )}
      {faces.length > 0 && (
        <>
          <h2 className="chip mt-10 !text-2xl">Just joined. Say hi.</h2>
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
        </>
      )}
    </section>
  );
}
