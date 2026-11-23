"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ago } from "@/lib/ago";
import { supabase } from "@/lib/supabase";
import { useAsk } from "./Dialogs";

type Report = {
  id: number;
  target_type: "comment" | "thread" | "reply";
  target_id: number;
  reason: string;
  created_at: string;
  profiles: { display_name: string } | null;
};
type Target = { body: string; user_id: string; author: string; link: string | null } | null;

const tables = { comment: "comments", thread: "threads", reply: "replies" } as const;
const labels = { comment: "Comment", thread: "Feed post", reply: "Reply" } as const;

async function findTarget(report: Report): Promise<Target> {
  const extra = { comment: ", target_type, target_slug", thread: "", reply: ", thread_id" }[report.target_type];
  const { data } = await supabase
    .from(tables[report.target_type])
    .select(`body, user_id, profiles!${tables[report.target_type]}_user_id_fkey(display_name)${extra}`)
    .eq("id", report.target_id)
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as {
    body: string;
    user_id: string;
    profiles: { display_name: string } | null;
    target_type?: string;
    target_slug?: string;
    thread_id?: number;
  };
  const link =
    report.target_type === "thread"
      ? `/community/${report.target_id}`
      : report.target_type === "reply"
        ? `/community/${row.thread_id}`
        : `/${row.target_type === "post" ? "news" : "ratings"}/${row.target_slug}`;
  return { body: row.body, user_id: row.user_id, author: row.profiles?.display_name ?? "Member", link };
}

export function ReportQueue() {
  const [items, setItems] = useState<{ report: Report; target: Target }[] | null>(null);
  const [failed, setFailed] = useState(false);
  const ask = useAsk();

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("reports")
      .select("id, target_type, target_id, reason, created_at, profiles(display_name)")
      .order("created_at");
    if (error) {
      setFailed(true);
      return;
    }
    setFailed(false);
    const reports = (data as unknown as Report[] | null) ?? [];
    setItems(await Promise.all(reports.map(async (report) => ({ report, target: await findTarget(report) }))));
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const dismiss = async (report: Report) => {
    await supabase.from("reports").delete().eq("target_type", report.target_type).eq("target_id", report.target_id);
    await load();
  };

  const removeContent = async (report: Report) => {
    const sure = await ask({
      title: "Remove this content?",
      body: "It is deleted for everyone. This cannot be undone.",
      confirm: "Remove",
      danger: true,
    });
    if (!sure) return;
    const { error } = await supabase.from(tables[report.target_type]).delete().eq("id", report.target_id);
    if (!error) await dismiss(report);
  };

  if (failed && items === null)
    return (
      <div className="mt-6">
        <p className="text-dim">The reports did not load. Check your connection and try again.</p>
        <button type="button" className="btn-soft mt-3" onClick={load}>
          Try again
        </button>
      </div>
    );
  if (items === null) return <p className="mt-6 text-dim">Loading...</p>;
  if (items.length === 0) return <p className="mt-6 text-dim">No open reports. All quiet.</p>;

  return (
    <ul className="mt-6 grid max-w-3xl gap-4">
      {items.map(({ report, target }) => (
        <li key={report.id} className="card p-6">
          <p className="text-sm text-dim">
            {labels[report.target_type]} reported by {report.profiles?.display_name ?? "a member"},{" "}
            {ago(report.created_at)}
          </p>
          <p className="mt-2 font-semibold">Reason: {report.reason}</p>
          {target ? (
            <blockquote className="mt-4 rounded-lg bg-room p-4">
              <p className="text-sm text-dim">
                Written by{" "}
                <Link href={`/members/${target.user_id}`} className="text-link">
                  {target.author}
                </Link>
              </p>
              <p className="mt-1 whitespace-pre-line break-words">{target.body || "(photo only)"}</p>
            </blockquote>
          ) : (
            <p className="mt-4 text-dim">The content was already removed.</p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            {target?.link && (
              <Link href={target.link} className="btn-soft">
                See it in place
              </Link>
            )}
            {target && (
              <button type="button" className="btn-soft text-peach" onClick={() => removeContent(report)}>
                Remove the content
              </button>
            )}
            <button type="button" className="btn-soft" onClick={() => dismiss(report)}>
              {target ? "Dismiss, it is fine" : "Clear"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
