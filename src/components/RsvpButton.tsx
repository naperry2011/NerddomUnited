"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";

export function RsvpButton({ slug, going }: { slug: string; going: number }) {
  const { member } = useMember();
  const memberId = member?.id;
  const [people, setPeople] = useState<string[] | null>(null);
  const [note, setNote] = useState<"" | "login" | "failed">("");
  const count = people ? people.length : going;
  const mine = !!memberId && !!people?.includes(memberId);

  useEffect(() => {
    let live = true;
    supabase
      .from("rsvps")
      .select("user_id")
      .eq("event_slug", slug)
      .then(({ data }) => {
        if (live && data) setPeople(data.map((r) => r.user_id as string));
      });
    return () => {
      live = false;
    };
  }, [slug]);

  const toggle = async () => {
    if (!memberId) {
      setNote("login");
      return;
    }
    const before = people ?? [];
    setPeople(mine ? before.filter((id) => id !== memberId) : [...before, memberId]);
    setNote("");
    const { error } = mine
      ? await supabase.from("rsvps").delete().eq("event_slug", slug).eq("user_id", memberId)
      : await supabase.from("rsvps").insert({ event_slug: slug, user_id: memberId });
    if (error) {
      setPeople(before);
      setNote("failed");
    }
  };

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" className={mine ? "btn-main" : "btn-soft"} aria-pressed={mine} onClick={toggle}>
          {mine ? "You are going" : "Count me in"}
        </button>
        <p className="font-semibold text-ink">{count} going</p>
      </div>
      <p className="mt-2 min-h-5 text-sm text-dim" aria-live="polite">
        {note === "login" && (
          <>
            <Link href="/account" className="text-link">
              Log in or join
            </Link>{" "}
            to save your seat.
          </>
        )}
        {note === "failed" && "That did not save. Try again in a moment."}
      </p>
    </div>
  );
}
