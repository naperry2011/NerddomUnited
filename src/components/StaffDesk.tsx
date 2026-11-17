"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";
import { useMember, type Member } from "@/lib/useMember";
import { useAsk } from "./Dialogs";
import { ReportQueue } from "./ReportQueue";

type Option = { value: string; label: string };
type Field = {
  key: string;
  label: string;
  kind: "text" | "area" | "paragraphs" | "lines" | "number" | "select" | "datetime" | "check";
  required?: boolean;
  help?: string;
  options?: Option[];
  step?: string;
};
type Section = {
  table: "posts" | "titles" | "events" | "polls";
  pk: "slug" | "id";
  label: string;
  singular: string;
  titleKey: string;
  order: string;
  nameFrom?: string;
  fields: Field[];
  defaults: (member: Member) => Row;
};
type Row = Record<string, unknown>;
type Form = Record<string, string | boolean>;

const channels: Option[] = [
  { value: "gaming", label: "Gaming" },
  { value: "anime", label: "Anime" },
  { value: "tabletop", label: "Tabletop" },
  { value: "offtopic", label: "Off-topic" },
];
const input = "mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink";

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);

const pad = (n: number) => String(n).padStart(2, "0");
const toLocal = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

function sections(titles: Option[], campaigns: Option[]): Section[] {
  return [
    {
      table: "posts",
      pk: "slug",
      label: "Posts",
      singular: "post",
      titleKey: "title",
      order: "published_at",
      nameFrom: "title",
      defaults: (m) => ({ channel: "gaming", author_name: m.name, read_mins: 3, published: true, author_id: m.id }),
      fields: [
        { key: "title", label: "Headline", kind: "text", required: true },
        { key: "channel", label: "Channel", kind: "select", options: channels, required: true },
        { key: "blurb", label: "Summary", kind: "area", required: true, help: "One or two sentences shown on cards." },
        { key: "body", label: "Article", kind: "paragraphs", required: true, help: "Leave a blank line between paragraphs." },
        { key: "author_name", label: "Byline", kind: "text", required: true },
        { key: "read_mins", label: "Minutes to read", kind: "number", required: true },
        {
          key: "art_from",
          label: "Artwork from a rated title",
          kind: "select",
          options: [{ value: "", label: "No artwork" }, ...titles],
        },
        { key: "published", label: "Published (visible to everyone)", kind: "check" },
      ],
    },
    {
      table: "titles",
      pk: "slug",
      label: "Reviews",
      singular: "review",
      titleKey: "name",
      order: "created_at",
      nameFrom: "name",
      defaults: (m) => ({ channel: "gaming", reviewer: m.name, staff_score: 8, published: true }),
      fields: [
        { key: "name", label: "Title", kind: "text", required: true, help: "Use the official name so artwork can be found." },
        { key: "channel", label: "Channel", kind: "select", options: channels.slice(0, 2), required: true },
        { key: "kind", label: "Genre", kind: "text", required: true },
        { key: "year", label: "Year (optional)", kind: "number" },
        {
          key: "search",
          label: "Anime only: name to look up on AniList",
          kind: "text",
          help: "Often the Japanese title. Leave empty for games.",
        },
        { key: "staff_score", label: "Nerddom score, 0 to 10", kind: "number", step: "0.1", required: true },
        { key: "verdict", label: "Verdict in one line", kind: "text", required: true },
        { key: "review", label: "Review", kind: "paragraphs", required: true, help: "Leave a blank line between paragraphs." },
        { key: "reviewer", label: "Reviewed by", kind: "text", required: true },
        { key: "published", label: "Published (visible to everyone)", kind: "check" },
      ],
    },
    {
      table: "events",
      pk: "slug",
      label: "Events",
      singular: "event",
      titleKey: "title",
      order: "starts_at",
      nameFrom: "title",
      defaults: () => ({ channel: "gaming", location: "Discord voice", published: true }),
      fields: [
        { key: "title", label: "Event name", kind: "text", required: true },
        { key: "channel", label: "Channel", kind: "select", options: channels, required: true },
        {
          key: "starts_at",
          label: "Starts",
          kind: "datetime",
          required: true,
          help: "Enter it in your own time zone. The site shows it in Eastern time.",
        },
        { key: "detail", label: "Details", kind: "area", required: true },
        { key: "location", label: "Where", kind: "text", required: true },
        {
          key: "campaign_slug",
          label: "Part of a campaign",
          kind: "select",
          options: [{ value: "", label: "Not a campaign session" }, ...campaigns],
        },
        { key: "published", label: "Published (visible to everyone)", kind: "check" },
      ],
    },
    {
      table: "polls",
      pk: "id",
      label: "Polls",
      singular: "poll",
      titleKey: "question",
      order: "created_at",
      defaults: () => ({ active: true }),
      fields: [
        { key: "question", label: "Question", kind: "text", required: true },
        { key: "options", label: "Choices", kind: "lines", required: true, help: "One per line, 2 to 8 choices." },
        {
          key: "active",
          label: "Active (the home page shows the newest active poll)",
          kind: "check",
        },
      ],
    },
  ];
}

const toForm = (fields: Field[], row: Row): Form =>
  Object.fromEntries(
    fields.map((f) => {
      const v = row[f.key];
      if (f.kind === "check") return [f.key, v === true];
      if (f.kind === "paragraphs") return [f.key, Array.isArray(v) ? v.join("\n\n") : ""];
      if (f.kind === "lines") return [f.key, Array.isArray(v) ? v.join("\n") : ""];
      if (f.kind === "datetime") return [f.key, typeof v === "string" ? toLocal(v) : ""];
      return [f.key, v === null || v === undefined ? "" : String(v)];
    }),
  );

const fromForm = (fields: Field[], form: Form): Row =>
  Object.fromEntries(
    fields.map((f) => {
      const v = form[f.key];
      if (f.kind === "check") return [f.key, v === true];
      const text = String(v).trim();
      if (f.kind === "paragraphs") return [f.key, text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)];
      if (f.kind === "lines") return [f.key, text.split("\n").map((p) => p.trim()).filter(Boolean)];
      if (f.kind === "number") return [f.key, text === "" ? null : Number(text)];
      if (f.kind === "datetime") return [f.key, new Date(text).toISOString()];
      return [f.key, text === "" && !f.required ? null : text];
    }),
  );

export function StaffDesk() {
  const { member, ready } = useMember();
  const [titles, setTitles] = useState<Option[]>([]);
  const [campaigns, setCampaigns] = useState<Option[]>([]);
  const [tab, setTab] = useState(0);
  const staff = !!member && member.role !== "member";

  useEffect(() => {
    if (!staff) return;
    let live = true;
    supabase
      .from("titles")
      .select("slug, name")
      .order("name")
      .then(({ data }) => live && setTitles((data ?? []).map((t) => ({ value: t.slug, label: t.name }))));
    supabase
      .from("campaigns")
      .select("slug, name")
      .order("name")
      .then(({ data }) => live && setCampaigns((data ?? []).map((c) => ({ value: c.slug, label: c.name }))));
    return () => {
      live = false;
    };
  }, [staff]);

  if (!ready) return <p className="text-dim">Checking who you are...</p>;

  if (!member || !staff)
    return (
      <div className="card max-w-xl p-7 text-dim">
        <p>
          This desk is for Nerddom staff.{" "}
          {member ? (
            "Your account is a member account."
          ) : (
            <Link href="/account" className="text-link">
              Log in first.
            </Link>
          )}
        </p>
      </div>
    );

  const all = sections(titles, campaigns);
  const section = all[tab];

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="What to manage">
        {all.map((s, i) => (
          <button key={s.table} type="button" className="tab" aria-pressed={tab === i} onClick={() => setTab(i)}>
            {s.label}
          </button>
        ))}
        <button type="button" className="tab" aria-pressed={tab === all.length} onClick={() => setTab(all.length)}>
          Reports
        </button>
      </div>
      {section ? <Manager key={section.table} section={section} member={member} /> : <ReportQueue />}
      <p className="mt-10 max-w-2xl text-sm text-dim">
        Changes reach the public pages within a couple of minutes. Campaign pages are edited in the Supabase table
        editor for now.
      </p>
    </>
  );
}

function Manager({ section, member }: { section: Section; member: Member }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [editing, setEditing] = useState<Row | "new" | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from(section.table).select("*").order(section.order, { ascending: false });
    setRows((data as Row[] | null) ?? []);
  }, [section]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  if (editing)
    return (
      <Editor
        section={section}
        row={editing === "new" ? null : editing}
        member={member}
        onDone={async () => {
          await load();
          setEditing(null);
        }}
        onCancel={() => setEditing(null)}
      />
    );

  return (
    <div className="mt-6">
      <button type="button" className="btn-main" onClick={() => setEditing("new")}>
        New {section.singular}
      </button>
      {rows === null ? (
        <p className="mt-6 text-dim">Loading...</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-dim">Nothing here yet.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {rows.map((row) => {
            const hidden = row.published === false || row.active === false;
            return (
              <li key={String(row[section.pk])}>
                <button
                  type="button"
                  className="card lift flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left"
                  onClick={() => setEditing(row)}
                >
                  <span className="display text-xl">{String(row[section.titleKey])}</span>
                  <span className={hidden ? "text-butter" : "text-dim"}>
                    {hidden ? (section.table === "polls" ? "Closed" : "Draft") : "Edit"}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Editor({
  section,
  row,
  member,
  onDone,
  onCancel,
}: {
  section: Section;
  row: Row | null;
  member: Member;
  onDone: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<Form>(() => toForm(section.fields, row ?? section.defaults(member)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ask = useAsk();
  const set = (key: string, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = fromForm(section.fields, form);
    let result;
    if (row) {
      result = await supabase.from(section.table).update(values).eq(section.pk, row[section.pk]);
    } else {
      const extra: Row = {};
      if (section.nameFrom) extra.slug = slugify(String(values[section.nameFrom]));
      if (section.table === "posts") extra.author_id = member.id;
      result = await supabase.from(section.table).insert({ ...values, ...extra });
    }
    setBusy(false);
    if (result.error) {
      setError(
        result.error.code === "23505"
          ? `There is already a ${section.singular} with that name. Change the name slightly.`
          : `That did not save: ${result.error.message}`,
      );
      return;
    }
    onDone();
  };

  const remove = async () => {
    if (!row) return;
    const sure = await ask({
      title: `Delete this ${section.singular}?`,
      body: "It is removed from the site for good. This cannot be undone.",
      confirm: "Delete",
      danger: true,
    });
    if (!sure) return;
    setBusy(true);
    const { error } = await supabase.from(section.table).delete().eq(section.pk, row[section.pk]);
    setBusy(false);
    if (error) setError(`That did not delete: ${error.message}`);
    else onDone();
  };

  return (
    <form onSubmit={save} className="card mt-6 grid max-w-3xl gap-5 p-7 sm:p-9">
      <h2 className="display text-3xl">{row ? `Edit ${section.singular}` : `New ${section.singular}`}</h2>

      {section.fields.map((f) =>
        f.kind === "check" ? (
          <label key={f.key} className="flex items-center gap-3 font-semibold">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[var(--mint)]"
              checked={form[f.key] === true}
              onChange={(e) => set(f.key, e.target.checked)}
            />
            {f.label}
          </label>
        ) : (
          <label key={f.key} className="font-semibold">
            {f.label}
            {f.kind === "select" ? (
              <select className={input} value={String(form[f.key])} onChange={(e) => set(f.key, e.target.value)}>
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : f.kind === "area" || f.kind === "paragraphs" || f.kind === "lines" ? (
              <textarea
                className={input}
                rows={f.kind === "paragraphs" ? 12 : 4}
                value={String(form[f.key])}
                onChange={(e) => set(f.key, e.target.value)}
                required={f.required}
              />
            ) : (
              <input
                className={input}
                type={f.kind === "number" ? "number" : f.kind === "datetime" ? "datetime-local" : "text"}
                step={f.step}
                value={String(form[f.key])}
                onChange={(e) => set(f.key, e.target.value)}
                required={f.required}
              />
            )}
            {f.help && <span className="mt-2 block text-sm font-normal text-dim">{f.help}</span>}
          </label>
        ),
      )}

      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn-main" disabled={busy}>
          {busy ? "Saving..." : "Save"}
        </button>
        <button type="button" className="btn-soft" onClick={onCancel}>
          Cancel
        </button>
        {row && (
          <button type="button" className="btn-soft ml-auto text-peach" onClick={remove} disabled={busy}>
            Delete
          </button>
        )}
      </div>
      {error && (
        <p className="text-peach" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
