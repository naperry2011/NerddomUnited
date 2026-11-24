"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ago } from "@/lib/ago";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";
import { useAsk } from "./Dialogs";
import { Avatar, GgButton, ReportButton, useBlocks } from "./social";

type Row = {
  id: number;
  body: string;
  created_at: string;
  edited_at: string | null;
  user_id: string;
  profiles: { display_name: string; avatar_path: string | null; role: string } | null;
  fans: string[];
};

// The relationship is named because reactions add a second path between these tables.
const fields = (table: "comments" | "replies") =>
  `id, body, created_at, edited_at, user_id, profiles!${table}_user_id_fkey(display_name, avatar_path, role)`;

// Comments on a post or a title, or replies in the feed. Same list, same form.
// Replies in the feed can also be given a GG.
export function Comments({
  kind,
  target,
  heading = "Comments",
}: {
  kind: "post" | "title" | "thread";
  target: string;
  heading?: string;
}) {
  const { member, ready } = useMember();
  const { blocked, block } = useBlocks(member?.id);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [failed, setFailed] = useState(false);
  const ask = useAsk();
  const isReply = kind === "thread";

  const load = useCallback(async () => {
    const query = isReply
      ? supabase.from("replies").select(fields("replies")).eq("thread_id", Number(target))
      : supabase.from("comments").select(fields("comments")).eq("target_type", kind).eq("target_slug", target);
    const { data, error } = await query.order("created_at");
    if (error) {
      setFailed(true);
      return;
    }
    setFailed(false);
    const found = (data as unknown as Omit<Row, "fans">[] | null) ?? [];
    let reactions: { reply_id: number; user_id: string }[] = [];
    if (isReply && found.length) {
      const result = await supabase
        .from("reply_reactions")
        .select("reply_id, user_id")
        .in(
          "reply_id",
          found.map((r) => r.id),
        );
      reactions = (result.data as typeof reactions | null) ?? [];
    }
    setRows(found.map((r) => ({ ...r, fans: reactions.filter((x) => x.reply_id === r.id).map((x) => x.user_id) })));
  }, [isReply, kind, target]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const post = async (event: FormEvent) => {
    event.preventDefault();
    if (!member || !draft.trim()) return;
    setBusy(true);
    setError("");
    const { error } = isReply
      ? await supabase.from("replies").insert({ thread_id: Number(target), user_id: member.id, body: draft.trim() })
      : await supabase
          .from("comments")
          .insert({ target_type: kind, target_slug: target, user_id: member.id, body: draft.trim() });
    if (error) setError("That did not post. Try again in a moment.");
    else {
      setDraft("");
      await load();
    }
    setBusy(false);
  };

  const remove = async (id: number) => {
    const sure = await ask({
      title: `Remove this ${isReply ? "reply" : "comment"}?`,
      body: "It is deleted for everyone. This cannot be undone.",
      confirm: "Remove",
      danger: true,
    });
    if (!sure) return;
    const { error } = await supabase
      .from(isReply ? "replies" : "comments")
      .delete()
      .eq("id", id);
    if (!error) setRows((current) => current?.filter((r) => r.id !== id) ?? null);
  };

  const edit = async (row: Row) => {
    // If the save fails the box opens again with what was typed, so nothing is lost.
    let typed = row.body;
    let failedOnce = false;
    for (;;) {
      const answer = await ask({
        title: `Edit your ${isReply ? "reply" : "comment"}`,
        body: failedOnce
          ? "That edit did not save. A suspended account cannot edit. Otherwise, try again in a moment."
          : undefined,
        confirm: "Save",
        fields: [{ name: "body", label: "What you said", value: typed, multiline: true, maxLength: 2000, required: true }],
      });
      const body = answer?.body.trim();
      if (!body || body === row.body) return;
      // A suspended account matches no rows and gets no error, so the saved row is asked for.
      const { data, error } = await supabase
        .from(isReply ? "replies" : "comments")
        .update({ body })
        .eq("id", row.id)
        .select("id");
      if (!error && data?.length) {
        const edited_at = new Date().toISOString();
        setRows((current) => current?.map((r) => (r.id === row.id ? { ...r, body, edited_at } : r)) ?? null);
        return;
      }
      typed = body;
      failedOnce = true;
    }
  };

  const gg = async (row: Row) => {
    if (!member) return;
    const had = row.fans.includes(member.id);
    const { error } = had
      ? await supabase.from("reply_reactions").delete().eq("reply_id", row.id).eq("user_id", member.id)
      : await supabase.from("reply_reactions").insert({ reply_id: row.id, user_id: member.id });
    if (error) return;
    const fans = had ? row.fans.filter((id) => id !== member.id) : [...row.fans, member.id];
    setRows((current) => current?.map((r) => (r.id === row.id ? { ...r, fans } : r)) ?? null);
  };

  const noun = isReply ? "reply" : "comment";
  const shown = rows?.filter((r) => !blocked.has(r.user_id));

  return (
    <section className="mt-14">
      <h2 className="display text-3xl">
        {heading} {shown && <span className="text-dim">{shown.length}</span>}
      </h2>

      {failed && !shown ? (
        <div className="mt-4">
          <p className="text-dim">These did not load. Check your connection and try again.</p>
          <button type="button" className="btn-soft mt-3" onClick={load}>
            Try again
          </button>
        </div>
      ) : !shown ? (
        <p className="mt-4 text-dim">Loading...</p>
      ) : shown.length === 0 ? (
        <p className="mt-4 text-dim">Nobody has said anything yet. Be the first.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {shown.map((c) => {
            const name = c.profiles?.display_name ?? "Member";
            const mine = member?.id === c.user_id;
            return (
              <li key={c.id} className="card bubble flex gap-4 p-5">
                <Avatar name={name} path={c.profiles?.avatar_path} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-dim">
                    <Link href={`/members/${c.user_id}`} className="font-semibold text-ink hover:underline">
                      {name}
                    </Link>
                    , {ago(c.created_at)}
                    {c.edited_at && ", edited"}
                  </p>
                  <p className="mt-1 whitespace-pre-line break-words leading-relaxed">{c.body}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    {isReply && (
                      <GgButton
                        count={c.fans.length}
                        on={!!member && c.fans.includes(member.id)}
                        onToggle={() => gg(c)}
                      />
                    )}
                    {member && !mine && (
                      <ReportButton type={isReply ? "reply" : "comment"} id={c.id} memberId={member.id} />
                    )}
                    {member && !mine && (c.profiles?.role ?? "member") === "member" && (
                      <button type="button" className="text-link text-sm" onClick={() => block(c.user_id)}>
                        Block
                      </button>
                    )}
                    {mine && (
                      <button type="button" className="text-link text-sm" onClick={() => edit(c)}>
                        Edit
                      </button>
                    )}
                    {(mine || (member && member.role !== "member")) && (
                      <button type="button" className="text-link text-sm" onClick={() => remove(c.id)}>
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {member ? (
        <form onSubmit={post} className="mt-6 grid max-w-2xl gap-3">
          <label className="font-semibold">
            Add a {noun} as {member.name}
            <textarea
              className="mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink"
              rows={3}
              maxLength={2000}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn-main justify-self-start" disabled={busy || !draft.trim()}>
            {busy ? "Posting..." : `Post ${noun}`}
          </button>
          {error && (
            <p className="text-peach" role="alert">
              {error}
            </p>
          )}
        </form>
      ) : (
        ready && (
          <p className="mt-6 inline-block rounded-lg bg-room px-4 py-2 text-dim">
            <Link href="/account" className="text-link">
              Log in or join
            </Link>{" "}
            to add a {noun}.
          </p>
        )
      )}
    </section>
  );
}
