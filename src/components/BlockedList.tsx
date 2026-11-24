"use client";

import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Row = { blocked_id: string; profiles: { display_name: string } | null };

// Everyone this member has blocked, with a way to undo it. Blocked members'
// posts are hidden everywhere else, so this is the one place to find them again.
export function BlockedList({ memberId }: { memberId: string }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState("");
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    // The relationship is named because blocks point at profiles twice.
    const { data, error } = await supabase
      .from("blocks")
      .select("blocked_id, profiles!blocks_blocked_id_fkey(display_name)")
      .eq("user_id", memberId);
    if (error) setProblem("Your blocked list did not load. Reload the page to try again.");
    else setRows((data as unknown as Row[] | null) ?? []);
  }, [memberId]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const unblock = async (otherId: string) => {
    setBusy(otherId);
    setProblem("");
    const { error } = await supabase.from("blocks").delete().eq("user_id", memberId).eq("blocked_id", otherId);
    if (error) setProblem("That did not work. Try again in a moment.");
    else setRows((current) => current?.filter((r) => r.blocked_id !== otherId) ?? null);
    setBusy("");
  };

  return (
    <section className="card mt-8 max-w-xl p-7 sm:p-9">
      <h2 className="display text-2xl">Blocked members</h2>
      {!rows ? (
        !problem && <p className="mt-3 text-dim">Loading...</p>
      ) : rows.length === 0 ? (
        <p className="mt-3 text-dim">You have not blocked anyone.</p>
      ) : (
        <ul className="mt-4 grid gap-3">
          {rows.map((row) => (
            <li key={row.blocked_id} className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-semibold">{row.profiles?.display_name ?? "Member"}</span>
              <button
                type="button"
                className="btn-soft !px-4 !py-2"
                disabled={busy === row.blocked_id}
                onClick={() => unblock(row.blocked_id)}
              >
                {busy === row.blocked_id ? "One moment..." : "Unblock"}
              </button>
            </li>
          ))}
        </ul>
      )}
      {problem && (
        <p className="mt-3 text-peach" role="alert">
          {problem}
        </p>
      )}
    </section>
  );
}
