"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";

// The home page is one cached page for everyone. These pieces adjust it in the
// browser for visitors and for signed-in members.

export function HeroActions() {
  const { member } = useMember();
  return (
    <div className="mt-9 flex flex-wrap gap-4">
      {member ? (
        <Link href="/community" className="btn-main">
          Open the feed
        </Link>
      ) : (
        <Link href="/account" className="btn-main">
          Join the crew
        </Link>
      )}
      {member ? (
        <Link href="/ratings" className="btn-soft">
          See the ratings
        </Link>
      ) : (
        <Link href="/account#login" className="btn-soft">
          Log in
        </Link>
      )}
    </div>
  );
}

// Waits for the session check, so a member never sees a flash of the landing page.
export function VisitorOnly({ children }: { children: ReactNode }) {
  const { member, ready } = useMember();
  return ready && !member ? <>{children}</> : null;
}

export function MemberOnly({ children }: { children: ReactNode }) {
  const { member } = useMember();
  return member ? <>{children}</> : null;
}

type Seat = { event_slug: string; events: { title: string; starts_at: string } | null };

export function MemberWelcome() {
  const { member } = useMember();
  const memberId = member?.id;
  const [seat, setSeat] = useState<{ title: string; when: string } | null>(null);

  useEffect(() => {
    if (!memberId) return;
    let live = true;
    supabase
      .from("rsvps")
      .select("event_slug, events(title, starts_at)")
      .eq("user_id", memberId)
      .then(({ data }) => {
        if (!live) return;
        const upcoming = ((data as unknown as Seat[] | null) ?? [])
          .flatMap((s) => (s.events ? [s.events] : []))
          .filter((e) => new Date(e.starts_at).getTime() > Date.now())
          .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
        setSeat(
          upcoming
            ? {
                title: upcoming.title,
                when: `${new Intl.DateTimeFormat("en-US", {
                  weekday: "long",
                  hour: "numeric",
                  timeZone: "America/New_York",
                }).format(new Date(upcoming.starts_at))} Eastern`,
              }
            : null,
        );
      });
    return () => {
      live = false;
    };
  }, [memberId]);

  if (!member) return null;

  return (
    <section className="mx-auto max-w-6xl px-5 pb-10 sm:px-8">
      <div className="card flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8">
        <div>
          <h2 className="display text-3xl sm:text-4xl">Welcome back, {member.name}.</h2>
          <p className="mt-2 text-lg text-dim">
            {seat ? (
              <>
                Your seat is saved for <span className="text-ink">{seat.title}</span>, {seat.when}.
              </>
            ) : (
              <>
                Nothing on your calendar yet.{" "}
                <Link href="/events" className="text-link">
                  See what is coming up.
                </Link>
              </>
            )}
          </p>
        </div>
        <Link href={`/members/${member.id}`} className="btn-soft">
          Your profile
        </Link>
      </div>
    </section>
  );
}
