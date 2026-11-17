"use client";

import { useEffect, useState } from "react";
import { mediaUrl } from "@/lib/media";
import { supabase } from "@/lib/supabase";

export function Avatar({ name, path, size = "md" }: { name: string; path?: string | null; size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-24 w-24 rounded-2xl text-4xl" : "h-10 w-10 rounded-lg";
  return path ? (
    // eslint-disable-next-line @next/next/no-img-element -- already resized on upload
    <img src={mediaUrl(path)} alt="" className={`${box} shrink-0 bg-room object-cover`} />
  ) : (
    <span
      className={`${box} flex shrink-0 items-center justify-center bg-room font-semibold text-lavender`}
      aria-hidden="true"
    >
      {name[0]?.toUpperCase()}
    </span>
  );
}

// The one reaction: GG. A count and a toggle.
export function GgButton({ count, on, onToggle }: { count: number; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
        on ? "border-mint bg-mint text-night" : "border-card-edge bg-room text-dim hover:border-mint hover:text-ink"
      }`}
      aria-pressed={on}
      aria-label={on ? "Take back your GG" : "Give this a GG"}
      onClick={onToggle}
    >
      GG <span className="score">{count}</span>
    </button>
  );
}

export function ReportButton({
  type,
  id,
  memberId,
}: {
  type: "thread" | "reply" | "comment";
  id: number;
  memberId: string;
}) {
  const [state, setState] = useState<"" | "sent" | "failed">("");

  const report = async () => {
    const reason = window.prompt("What is wrong with this? Staff will see your note.")?.trim();
    if (!reason) return;
    const { error } = await supabase
      .from("reports")
      .insert({ user_id: memberId, target_type: type, target_id: id, reason: reason.slice(0, 500) });
    setState(!error || error.code === "23505" ? "sent" : "failed");
  };

  if (state === "sent") return <span className="text-sm text-mint">Reported. Staff will take a look.</span>;

  return (
    <button type="button" className="text-link text-sm" onClick={report}>
      {state === "failed" ? "Report did not send. Try again" : "Report"}
    </button>
  );
}

// The ids this member has blocked, plus a way to block one more.
export function useBlocks(memberId?: string) {
  const [blocked, setBlocked] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!memberId) return;
    let live = true;
    supabase
      .from("blocks")
      .select("blocked_id")
      .eq("user_id", memberId)
      .then(({ data }) => {
        if (live) setBlocked(new Set((data ?? []).map((b) => b.blocked_id as string)));
      });
    return () => {
      live = false;
    };
  }, [memberId]);

  const block = async (otherId: string) => {
    if (!memberId || !window.confirm("Block this member? You will stop seeing their posts and replies.")) return;
    const { error } = await supabase.from("blocks").insert({ user_id: memberId, blocked_id: otherId });
    if (!error) setBlocked((current) => new Set(current).add(otherId));
  };

  const unblock = async (otherId: string) => {
    if (!memberId) return;
    const { error } = await supabase.from("blocks").delete().eq("user_id", memberId).eq("blocked_id", otherId);
    if (!error)
      setBlocked((current) => {
        const next = new Set(current);
        next.delete(otherId);
        return next;
      });
  };

  return { blocked: memberId ? blocked : new Set<string>(), block, unblock };
}
