"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { PollInfo } from "@/lib/data";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";

export function Poll({ poll }: { poll: PollInfo }) {
  const { member } = useMember();
  const memberId = member?.id;
  const [counts, setCounts] = useState<number[]>(() => poll.options.map(() => 0));
  const [vote, setVote] = useState<number | null>(null);
  const [note, setNote] = useState<"" | "login" | "failed">("");
  const choice = memberId ? vote : null;

  useEffect(() => {
    let live = true;
    supabase
      .from("poll_tallies")
      .select("option_index, votes")
      .eq("poll_id", poll.id)
      .then(({ data }) => {
        if (!live || !data) return;
        setCounts(poll.options.map((_, i) => data.find((d) => d.option_index === i)?.votes ?? 0));
      });
    return () => {
      live = false;
    };
  }, [poll]);

  useEffect(() => {
    if (!memberId) return;
    let live = true;
    supabase
      .from("poll_votes")
      .select("option_index")
      .eq("poll_id", poll.id)
      .eq("user_id", memberId)
      .maybeSingle()
      .then(({ data }) => {
        if (live) setVote(data?.option_index ?? null);
      });
    return () => {
      live = false;
    };
  }, [memberId, poll.id]);

  const pick = async (i: number) => {
    if (!memberId) {
      setNote("login");
      return;
    }
    const before = { vote, counts };
    const next = vote === i ? null : i;
    setVote(next);
    setCounts(counts.map((c, k) => c - (k === vote ? 1 : 0) + (k === next ? 1 : 0)));
    setNote("");
    const { error } =
      next === null
        ? await supabase.from("poll_votes").delete().eq("poll_id", poll.id).eq("user_id", memberId)
        : await supabase.from("poll_votes").upsert({ poll_id: poll.id, user_id: memberId, option_index: next });
    if (error) {
      setVote(before.vote);
      setCounts(before.counts);
      setNote("failed");
    }
  };

  const total = counts.reduce((a, b) => a + b, 0);

  return (
    <div className="card p-7 sm:p-9">
      <h3 className="display text-3xl sm:text-4xl">{poll.question}</h3>
      <div className="mt-6 grid gap-3">
        {poll.options.map((option, i) => {
          const pct = total ? Math.round((Math.max(counts[i], 0) / total) * 100) : 0;
          return (
            <button
              key={option}
              type="button"
              className="poll-option"
              aria-pressed={choice === i}
              onClick={() => pick(i)}
            >
              <span className="poll-bar" style={{ width: choice === null ? 0 : `${pct}%` }} />
              <span className="relative">{option}</span>
              {choice !== null && <span className="score relative text-lg">{pct}%</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-5 text-dim" aria-live="polite">
        {note === "login" ? (
          <>
            <Link href="/account" className="text-link">
              Log in or join
            </Link>{" "}
            to vote.
          </>
        ) : note === "failed" ? (
          "That vote did not save. Try again in a moment."
        ) : choice === null ? (
          "Tap one to see how the crew voted."
        ) : (
          `You picked ${poll.options[choice]}. ${total} ${total === 1 ? "vote" : "votes"} so far.`
        )}
      </p>
    </div>
  );
}
