"use client";

import { useEffect, useRef, useState } from "react";
import { mediaUrl } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import { useAsk } from "./Dialogs";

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

// The one reaction: GG. A count and a toggle. A second tap is ignored until the
// first has been saved, so a fast double tap cannot leave the button out of step.
export function GgButton({
  count,
  on,
  onToggle,
}: {
  count: number;
  on: boolean;
  onToggle: () => void | Promise<void>;
}) {
  const saving = useRef(false);
  const tap = async () => {
    if (saving.current) return;
    saving.current = true;
    try {
      await onToggle();
    } finally {
      saving.current = false;
    }
  };

  return (
    <button
      type="button"
      className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
        on ? "border-mint bg-mint text-night" : "border-card-edge bg-room text-dim hover:border-mint hover:text-ink"
      }`}
      aria-pressed={on}
      aria-label={on ? "Take back your GG" : "Give this a GG"}
      onClick={tap}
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
  const ask = useAsk();

  const report = async () => {
    // If the send fails the box opens again with what was typed, so nothing is lost.
    let typed = "";
    for (;;) {
      const answer = await ask({
        title: "Report this to staff",
        body: typed
          ? "That report did not send. Your note is still here. Try again."
          : "Staff will see your note and take a look. The person you report is not told who sent it.",
        confirm: "Send report",
        fields: [{ name: "reason", label: "What is wrong with it?", value: typed, required: true, maxLength: 500 }],
      });
      const reason = answer?.reason.trim();
      if (!reason) return;
      const { error } = await supabase
        .from("reports")
        .insert({ user_id: memberId, target_type: type, target_id: id, reason: reason.slice(0, 500) });
      if (!error || error.code === "23505") {
        setState("sent");
        return;
      }
      setState("failed");
      typed = reason;
    }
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
  const ask = useAsk();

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
    if (!memberId) return;
    const sure = await ask({
      title: "Block this member?",
      body: "You will stop seeing their posts and replies. To undo it, open your account and look under Blocked members.",
      confirm: "Block",
      danger: true,
    });
    if (!sure) return;
    const { error } = await supabase.from("blocks").insert({ user_id: memberId, blocked_id: otherId });
    if (!error) {
      setBlocked((current) => new Set(current).add(otherId));
      return;
    }
    // The database refuses a block on staff, admins and the owner.
    await ask({
      title: error.code === "42501" ? "Staff cannot be blocked" : "That did not work",
      body:
        error.code === "42501"
          ? "Staff post things every member needs to see. If one of them is the problem, use Send feedback at the bottom of the page."
          : "Try again in a moment.",
      confirm: "OK",
    });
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
