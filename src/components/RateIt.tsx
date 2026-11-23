"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";

const reactions = [
  "",
  "Ouch.",
  "Rough.",
  "Not for you.",
  "Meh.",
  "Fine.",
  "Decent.",
  "Good stuff.",
  "Great.",
  "Loved it.",
  "All-timer.",
];

export function RateIt({
  slug,
  title,
  kind,
  label = "Rate this week's pick",
}: {
  slug: string;
  title: string;
  kind: string;
  label?: string;
}) {
  const { member } = useMember();
  const memberId = member?.id;
  const [saved, setSaved] = useState(0);
  const [hover, setHover] = useState(0);
  const [note, setNote] = useState<"" | "login" | "saved" | "removed" | "failed">("");
  const score = memberId ? saved : 0;
  const shown = hover || score;

  useEffect(() => {
    if (!memberId) return;
    let live = true;
    supabase
      .from("ratings")
      .select("score")
      .eq("title_slug", slug)
      .eq("user_id", memberId)
      .maybeSingle()
      .then(({ data }) => {
        if (live) setSaved(data?.score ?? 0);
      });
    return () => {
      live = false;
    };
  }, [memberId, slug]);

  const pick = async (n: number) => {
    if (!memberId) {
      setNote("login");
      return;
    }
    const before = saved;
    const next = saved === n ? 0 : n;
    setSaved(next);
    const { error } = next
      ? await supabase
          .from("ratings")
          .upsert({ title_slug: slug, user_id: memberId, score: next, updated_at: new Date().toISOString() })
      : await supabase.from("ratings").delete().eq("title_slug", slug).eq("user_id", memberId);
    if (error) {
      setSaved(before);
      setNote("failed");
    } else setNote(next ? "saved" : "removed");
  };

  return (
    <div className="card ch-tabletop p-7 sm:p-9">
      <p className="text-dim">{label}</p>
      <h3 className="display mt-1 text-3xl sm:text-4xl">{title}</h3>
      <p className="mt-1 text-dim">{kind}</p>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="group"
        aria-label={`Your score for ${title}, 1 to 10`}
        onMouseLeave={() => setHover(0)}
      >
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className="rate-dot"
            data-on={n <= shown}
            aria-pressed={score === n}
            aria-label={`${n} out of 10`}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => pick(n)}
          >
            {n}
          </button>
        ))}
      </div>

      <p className="mt-5 min-h-7 text-lg" aria-live="polite">
        {shown ? (
          <>
            <span className="score text-2xl text-mint">{shown}</span>{" "}
            <span className="text-ink">{reactions[shown]}</span>
            {saved > 0 && shown === saved && <span className="text-sm text-dim"> Tap it again to remove it.</span>}
          </>
        ) : (
          <span className="text-dim">Tap a number. Your score joins the community score.</span>
        )}
      </p>
      <p className="min-h-6 text-sm text-dim" aria-live="polite">
        {note === "login" && (
          <>
            <Link href="/account" className="text-link">
              Log in or join
            </Link>{" "}
            to save your score.
          </>
        )}
        {note === "saved" && "Saved. The community score catches up within a few minutes."}
        {note === "removed" && "Your score was removed."}
        {note === "failed" && "That did not save. Try again in a moment."}
      </p>
    </div>
  );
}
