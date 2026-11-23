"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ago } from "@/lib/ago";
import { supabase } from "@/lib/supabase";

type Note = {
  id: number;
  user_id: string;
  source: "web" | "app";
  kind: "bug" | "idea" | "other";
  body: string;
  context: string;
  app_version: string;
  status: "open" | "done";
  created_at: string;
  profiles: { display_name: string } | null;
};

const kinds = { bug: "Broken", idea: "Idea", other: "Other" } as const;
const tone = { bug: "text-peach", idea: "text-mint", other: "text-dim" } as const;

// What testers and members have told the admins. Open notes first.
export function FeedbackInbox() {
  const [notes, setNotes] = useState<Note[] | null | undefined>(undefined);
  const [showDone, setShowDone] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("feedback")
      .select("id, user_id, source, kind, body, context, app_version, status, created_at, profiles(display_name)")
      .order("created_at", { ascending: false })
      .limit(300);
    setNotes(error ? null : ((data as unknown as Note[] | null) ?? []));
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const setStatus = async (note: Note, status: Note["status"]) => {
    await supabase.from("feedback").update({ status }).eq("id", note.id);
    await load();
  };

  const remove = async (note: Note) => {
    await supabase.from("feedback").delete().eq("id", note.id);
    await load();
  };

  if (notes === undefined) return <p className="text-dim">Loading feedback...</p>;
  if (notes === null)
    return (
      <p className="card max-w-xl p-6 text-dim">
        Feedback could not be loaded. If the edits and feedback SQL file has not been run in Supabase yet, run it and
        reload.
      </p>
    );

  const open = notes.filter((n) => n.status === "open");
  const shown = showDone ? notes : open;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-dim">
          <span className="score text-2xl text-ink">{open.length}</span> open, {notes.length - open.length} done
        </p>
        <button type="button" className="tab" aria-pressed={showDone} onClick={() => setShowDone(!showDone)}>
          {showDone ? "Hide finished notes" : "Show finished notes"}
        </button>
      </div>

      {shown.length === 0 ? (
        <p className="card mt-6 max-w-2xl p-6 text-dim">
          {notes.length === 0
            ? "No feedback yet. Testers reach this from the Send feedback link at the bottom of the site, and from their account screen in the app."
            : "Nothing open. Every note has been dealt with."}
        </p>
      ) : (
        <ul className="mt-6 grid max-w-4xl gap-4">
          {shown.map((n) => (
            <li key={n.id} className={`card p-6 ${n.status === "done" ? "opacity-60" : ""}`}>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-dim">
                <span className={`font-semibold ${tone[n.kind]}`}>{kinds[n.kind]}</span>
                <Link href={`/members/${n.user_id}`} className="text-link">
                  {n.profiles?.display_name ?? "A member"}
                </Link>
                <span>{ago(n.created_at)}</span>
                <span>
                  {n.source === "app" ? `Phone app${n.app_version ? ` ${n.app_version}` : ""}` : "Website"}
                  {n.context && `, on ${n.context}`}
                </span>
              </p>
              <p className="mt-3 whitespace-pre-line break-words text-lg leading-relaxed">{n.body}</p>
              <div className="mt-4 flex flex-wrap gap-4">
                <button
                  type="button"
                  className="text-link text-sm"
                  onClick={() => setStatus(n, n.status === "open" ? "done" : "open")}
                >
                  {n.status === "open" ? "Mark as done" : "Reopen"}
                </button>
                <button type="button" className="text-link text-sm" onClick={() => remove(n)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
