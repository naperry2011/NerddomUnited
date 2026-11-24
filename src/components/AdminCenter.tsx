"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { ago } from "@/lib/ago";
import { supabase } from "@/lib/supabase";
import { useMember, type Member } from "@/lib/useMember";
import { useAsk } from "./Dialogs";
import { Avatar } from "./social";

type Day = { day: string; signups: number; posts: number; replies: number; ggs: number; ratings: number };
type Stats = {
  members_total: number;
  members_week: number;
  members_prev_week: number;
  active_week: number;
  active_prev_week: number;
  open_reports: number;
  funnel: number[];
  series: Day[];
  top_posts: { id: number; text: string; author: string; gg: number; replies: number }[];
  top_titles: { slug: string; name: string; votes: number; average: number }[];
  events: { slug: string; title: string; starts_at: string; going: number }[];
  poll: { question: string; options: string[]; votes: Record<string, number> } | null;
  top_members: { id: string; name: string; posts: number }[];
  quiet: { id: string; name: string; last_active: string }[];
};
type Row = {
  id: string;
  name: string;
  role: Member["role"];
  created_at: string;
  avatar_path: string | null;
  onboarded: boolean;
  posts: number;
  replies: number;
  ratings: number;
  last_active: string | null;
  suspended_until: string | null;
};
type Notice = { id: number; body: string; link: string | null; active: boolean };
type Pinned = { id: number; title: string | null; body: string };

const input = "w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim";
const shortDay = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dayLabel = (day: string) => shortDay.format(new Date(`${day}T00:00:00Z`));
const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

// Insights -----------------------------------------------------------------------

export function Insights() {
  const [stats, setStats] = useState<Stats | null | undefined>(undefined);
  const [asTable, setAsTable] = useState(false);

  useEffect(() => {
    let live = true;
    supabase.rpc("admin_stats").then(({ data }) => {
      if (live) setStats((data as Stats | null) ?? null);
    });
    return () => {
      live = false;
    };
  }, []);

  if (stats === undefined) return <p className="mt-8 text-dim">Gathering the numbers...</p>;
  if (stats === null)
    return (
      <p className="card mt-8 max-w-xl p-6 text-dim">
        The numbers could not be loaded. If the admin SQL file has not been run in Supabase yet, run it and reload.
      </p>
    );

  const steps = ["Signed up", "Passed the hello", "Agreed to the rules", "Did first actions", "Finished"];
  const signed = stats.funnel[0] || 0;
  const pollTotal = stats.poll ? Object.values(stats.poll.votes).reduce((a, b) => a + b, 0) : 0;
  const charts: { key: keyof Omit<Day, "day">; title: string }[] = [
    { key: "signups", title: "Sign ups" },
    { key: "posts", title: "Feed posts" },
    { key: "replies", title: "Replies and comments" },
    { key: "ggs", title: "GGs given" },
    { key: "ratings", title: "Ratings" },
  ];

  return (
    <div className="mt-8 grid gap-12">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Members" value={stats.members_total} />
        <Tile label="New this week" value={stats.members_week} before={stats.members_prev_week} />
        <Tile
          label="Active this week"
          value={stats.active_week}
          before={stats.active_prev_week}
          note={
            stats.members_total
              ? `${Math.round((stats.active_week / stats.members_total) * 100)}% of all members`
              : undefined
          }
        />
        <Tile
          label="Open reports"
          value={stats.open_reports}
          note={stats.open_reports ? "Waiting in the staff desk" : "Nothing waiting"}
          alert={stats.open_reports > 0}
        />
      </section>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="display text-3xl">The last 30 days</h2>
            <p className="mt-1 text-dim">One chart per measure, each on its own scale. Days are Eastern time.</p>
          </div>
          <button type="button" className="tab" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
            {asTable ? "Show charts" : "Show as a table"}
          </button>
        </div>
        {asTable ? (
          <div className="card mt-6 overflow-x-auto p-2">
            <table className="w-full min-w-[32rem] text-left">
              <thead className="text-sm text-dim">
                <tr>
                  <th className="px-4 py-2 font-semibold">Day</th>
                  {charts.map((c) => (
                    <th key={c.key} className="px-4 py-2 text-right font-semibold">
                      {c.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...stats.series].reverse().map((d) => (
                  <tr key={d.day} className="border-t border-card-edge">
                    <td className="px-4 py-2">{dayLabel(d.day)}</td>
                    {charts.map((c) => (
                      <td key={c.key} className="score px-4 py-2 text-right">
                        {d[c.key]}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {charts.map((c) => (
              <DayBars key={c.key} title={c.title} days={stats.series.map((d) => ({ day: d.day, value: d[c.key] }))} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="display text-3xl">Welcome flow</h2>
        <p className="mt-1 max-w-2xl text-dim">
          How far new members get. A big drop between two rows is the step to make easier.
        </p>
        <ol className="card mt-6 grid max-w-3xl gap-4 p-6">
          {steps.map((label, i) => {
            const count = stats.funnel[i] ?? 0;
            const pct = signed ? Math.round((count / signed) * 100) : 0;
            return (
              <li key={label} className="grid grid-cols-[9.5rem_1fr_5rem] items-center gap-4">
                <span>{label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-room">
                  <span className="block h-full rounded-full bg-lavender" style={{ width: `${pct}%` }} />
                </span>
                <span className="text-right">
                  <span className="score text-lg">{count}</span> <span className="text-sm text-dim">{pct}%</span>
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="grid gap-10 lg:grid-cols-2">
        <Panel title="What is landing" hint="Most GG'd posts, last 30 days" empty={!stats.top_posts.length}>
          {stats.top_posts.map((p) => (
            <li key={p.id}>
              <Link href={`/community/${p.id}`} className="card lift block px-5 py-3">
                <span className="line-clamp-2">{p.text}</span>
                <span className="mt-1 block text-sm text-dim">
                  {p.author}. {p.gg} GG, {p.replies} {p.replies === 1 ? "reply" : "replies"}
                </span>
              </Link>
            </li>
          ))}
        </Panel>

        <Panel title="Most rated titles" hint="By number of member ratings" empty={!stats.top_titles.length}>
          {stats.top_titles.map((t) => (
            <li key={t.slug}>
              <Link href={`/ratings/${t.slug}`} className="card lift flex items-center justify-between gap-4 px-5 py-3">
                <span>{t.name}</span>
                <span className="text-sm text-dim">
                  <span className="score text-lg text-ink">{t.votes}</span> {t.votes === 1 ? "rating" : "ratings"},
                  average {Number(t.average).toFixed(1)}
                </span>
              </Link>
            </li>
          ))}
        </Panel>

        <Panel title="Event turnout" hint="Seats saved, recent and upcoming" empty={!stats.events.length}>
          {stats.events.map((e) => (
            <li key={e.slug} className="card flex items-center justify-between gap-4 px-5 py-3">
              <span>
                {e.title}
                <span className="block text-sm text-dim">{fullDate.format(new Date(e.starts_at))}</span>
              </span>
              <span className="text-sm text-dim">
                <span className="score text-lg text-ink">{e.going}</span> going
              </span>
            </li>
          ))}
        </Panel>

        <Panel title="Live poll" hint={stats.poll?.question ?? "No active poll"} empty={!stats.poll}>
          {stats.poll?.options.map((option, i) => {
            const votes = stats.poll?.votes[String(i)] ?? 0;
            const pct = pollTotal ? Math.round((votes / pollTotal) * 100) : 0;
            return (
              <li key={option} className="grid grid-cols-[1fr_6rem] items-center gap-4">
                <span>
                  {option}
                  <span className="mt-1 block h-2 overflow-hidden rounded-full bg-room">
                    <span className="block h-full rounded-full bg-lavender" style={{ width: `${pct}%` }} />
                  </span>
                </span>
                <span className="text-right text-sm text-dim">
                  <span className="score text-lg text-ink">{votes}</span> {pct}%
                </span>
              </li>
            );
          })}
        </Panel>

        <Panel title="People to thank" hint="Most posts and replies, last 30 days" empty={!stats.top_members.length}>
          {stats.top_members.map((m) => (
            <li key={m.id}>
              <Link href={`/members/${m.id}`} className="card lift flex items-center justify-between gap-4 px-5 py-3">
                <span>{m.name}</span>
                <span className="text-sm text-dim">
                  <span className="score text-lg text-ink">{m.posts}</span> posts and replies
                </span>
              </Link>
            </li>
          ))}
        </Panel>

        <Panel title="People to check on" hint="Were active, quiet for two weeks or more" empty={!stats.quiet.length}>
          {stats.quiet.map((m) => (
            <li key={m.id}>
              <Link href={`/members/${m.id}`} className="card lift flex items-center justify-between gap-4 px-5 py-3">
                <span>{m.name}</span>
                <span className="text-sm text-dim">last seen {ago(m.last_active)}</span>
              </Link>
            </li>
          ))}
        </Panel>
      </section>
    </div>
  );
}

function Tile({
  label,
  value,
  before,
  note,
  alert,
}: {
  label: string;
  value: number;
  before?: number;
  note?: string;
  alert?: boolean;
}) {
  const change = before === undefined ? null : value - before;
  return (
    <div className={`card p-6 ${alert ? "!border-peach" : ""}`}>
      <p className="text-dim">{label}</p>
      <p className="score mt-1 text-5xl">{value}</p>
      <p className="mt-2 min-h-5 text-sm text-dim">
        {change !== null &&
          (change === 0
            ? "Same as the week before"
            : `${change > 0 ? "Up" : "Down"} ${Math.abs(change)} from the week before`)}
        {change !== null && note ? ". " : ""}
        {note}
      </p>
    </div>
  );
}

function Panel({
  title,
  hint,
  empty,
  children,
}: {
  title: string;
  hint: string;
  empty: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="display text-2xl">{title}</h2>
      <p className="mt-1 text-dim">{hint}</p>
      {empty ? (
        <p className="card mt-4 p-5 text-dim">Nothing to show yet.</p>
      ) : (
        <ul className="mt-4 grid gap-3">{children}</ul>
      )}
    </div>
  );
}

// One measure, one scale, thirty thin bars. Hover or focus a day to read it.
function DayBars({ title, days }: { title: string; days: { day: string; value: number }[] }) {
  const [at, setAt] = useState<number | null>(null);
  const total = days.reduce((sum, d) => sum + d.value, 0);
  const max = Math.max(1, ...days.map((d) => d.value));
  const W = 300;
  const H = 84;
  const slot = W / days.length;
  const bar = slot - 2;
  const focus = at === null ? null : days[at];

  return (
    <figure className="card p-5">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-dim">
          <span className="score text-xl text-ink">{total}</span> in 30 days
        </span>
      </figcaption>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mt-4 w-full"
        role="img"
        aria-label={`${title} per day for the last 30 days. Total ${total}, busiest day ${max}.`}
        onMouseLeave={() => setAt(null)}
      >
        <line x1="0" y1={H - 0.5} x2={W} y2={H - 0.5} stroke="var(--card-edge)" />
        {days.map((d, i) => {
          const h = d.value ? Math.max(3, (d.value / max) * (H - 6)) : 0;
          const x = i * slot + 1;
          const r = Math.min(3, bar / 2, h);
          return (
            <g key={d.day} onMouseEnter={() => setAt(i)}>
              {h > 0 && (
                <path
                  d={`M${x} ${H - 1}V${H - 1 - h + r}Q${x} ${H - 1 - h} ${x + r} ${H - 1 - h}H${x + bar - r}Q${x + bar} ${H - 1 - h} ${x + bar} ${H - 1 - h + r}V${H - 1}Z`}
                  fill={at === i ? "var(--ink)" : "var(--lavender)"}
                />
              )}
              <rect x={i * slot} y="0" width={slot} height={H} fill="transparent" />
            </g>
          );
        })}
      </svg>
      <p className="mt-2 flex justify-between text-sm text-dim" aria-live="polite">
        {focus ? (
          <span className="text-ink">
            {dayLabel(focus.day)}: <span className="score">{focus.value}</span>
          </span>
        ) : (
          <>
            <span>{dayLabel(days[0].day)}</span>
            <span>busiest day {max === 1 && total === 0 ? 0 : max}</span>
            <span>{dayLabel(days[days.length - 1].day)}</span>
          </>
        )}
      </p>
    </figure>
  );
}

// Members ------------------------------------------------------------------------

export function Members() {
  const { member: me } = useMember();
  const ask = useAsk();
  const owner = me?.role === "owner";
  const [rows, setRows] = useState<Row[] | null>(null);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const { data, error } = await supabase.rpc("admin_members");
    if (error) {
      setError("The member list did not load. Reload the page to try again.");
      return;
    }
    setRows((data as Row[] | null) ?? []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const shown = useMemo(
    () => rows?.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase())),
    [rows, query],
  );

  const run = async (action: PromiseLike<{ error: { message: string } | null }>) => {
    setError("");
    const { error } = await action;
    if (error) setError(error.message);
    await load();
  };

  // A role is real power, and the dropdown is one slip away from the wrong one.
  const setRole = async (row: Row, role: string) => {
    if (role === row.role) return;
    const gains =
      role === "admin"
        ? "They will be able to open the command center, suspend and remove members, and post announcements."
        : role === "staff"
          ? "They will be able to open the staff desk, publish posts, reviews and events, and remove anyone's content."
          : "They will lose the staff desk and any moderation powers.";
    const sure = await ask({
      title: `Make ${row.name} ${role === "admin" ? "an admin" : role === "staff" ? "staff" : "a regular member"}?`,
      body: `${gains} Members can no longer block them once they are staff. This is recorded in the audit log.`,
      confirm: "Change role",
      danger: role !== "member",
    });
    if (!sure) return;
    await run(supabase.rpc("admin_set_role", { target: row.id, new_role: role }));
  };

  const suspend = async (row: Row) => {
    const answer = await ask({
      title: `Suspend ${row.name}?`,
      body: "They can still read, rate and RSVP, but cannot post, reply or comment until it ends.",
      confirm: "Suspend",
      danger: true,
      fields: [
        { name: "days", label: "For how many days", type: "number", value: "7", required: true },
        { name: "reason", label: "Reason (the member sees this)", maxLength: 300 },
      ],
    });
    const days = Number(answer?.days);
    if (!answer || !Number.isFinite(days) || days <= 0) return;
    const ends = new Date();
    ends.setHours(ends.getHours() + Math.round(days * 24));
    await run(
      supabase.from("suspensions").upsert({
        user_id: row.id,
        ends_at: ends.toISOString(),
        reason: answer.reason.trim(),
        created_by: me?.id,
      }),
    );
  };

  const lift = (row: Row) => run(supabase.from("suspensions").delete().eq("user_id", row.id));

  const remove = async (row: Row) => {
    const answer = await ask({
      title: `Remove ${row.name}'s account?`,
      body: "This deletes the account and everything they posted. It cannot be undone.",
      confirm: "Remove for good",
      danger: true,
      fields: [{ name: "name", label: `Type ${row.name} to confirm`, mustEqual: row.name, required: true }],
    });
    if (answer) await run(supabase.rpc("admin_remove_member", { target: row.id }));
  };

  return (
    <div className="mt-8">
      <input
        className={`${input} max-w-md`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search members by name"
        aria-label="Search members by name"
      />
      {error && (
        <p className="mt-4 text-peach" role="alert">
          {error}
        </p>
      )}
      {!shown ? (
        !error && <p className="mt-6 text-dim">Loading members...</p>
      ) : shown.length === 0 ? (
        <p className="mt-6 text-dim">No members match.</p>
      ) : (
        <ul className="mt-6 grid gap-3">
          {shown.map((row) => {
            const self = row.id === me?.id;
            const senior = row.role === "admin" || row.role === "owner";
            const locked = self || row.role === "owner" || (senior && !owner);
            return (
              <li key={row.id} className="card flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
                <div className="flex min-w-0 flex-1 basis-56 items-center gap-3">
                  <Avatar name={row.name} path={row.avatar_path} />
                  <div className="min-w-0">
                    <Link href={`/members/${row.id}`} className="font-semibold hover:underline">
                      {row.name}
                    </Link>
                    <p className="text-sm text-dim">
                      Joined {fullDate.format(new Date(row.created_at))}
                      {!row.onboarded && ". Has not finished the welcome"}
                    </p>
                  </div>
                </div>
                <p className="basis-56 text-sm text-dim">
                  {row.posts} {row.posts === 1 ? "post" : "posts"}, {row.replies}{" "}
                  {row.replies === 1 ? "reply" : "replies"}, {row.ratings} {row.ratings === 1 ? "rating" : "ratings"}
                  <span className="block">
                    {row.last_active ? `Last active ${ago(row.last_active)}` : "No activity yet"}
                  </span>
                  {row.suspended_until && (
                    <span className="block text-peach">
                      Suspended until {fullDate.format(new Date(row.suspended_until))}
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  {locked ? (
                    <span className="rounded-lg border border-card-edge px-3 py-2 capitalize text-dim">{row.role}</span>
                  ) : (
                    <select
                      className="rounded-lg border border-card-edge bg-room px-3 py-2 text-ink"
                      value={row.role}
                      aria-label={`Role for ${row.name}`}
                      onChange={(e) => setRole(row, e.target.value)}
                    >
                      <option value="member">Member</option>
                      <option value="staff">Staff</option>
                      {owner && <option value="admin">Admin</option>}
                    </select>
                  )}
                  {!self && !senior && (
                    <>
                      <button
                        type="button"
                        className="text-link text-sm"
                        onClick={() => (row.suspended_until ? lift(row) : suspend(row))}
                      >
                        {row.suspended_until ? "Lift suspension" : "Suspend"}
                      </button>
                      <button type="button" className="text-link text-sm !text-peach" onClick={() => remove(row)}>
                        Remove account
                      </button>
                    </>
                  )}
                  {self && <span className="text-sm text-dim">This is you</span>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// Tools --------------------------------------------------------------------------

export function Tools() {
  const [notices, setNotices] = useState<Notice[] | null>(null);
  const [pinned, setPinned] = useState<Pinned[]>([]);
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [n, p] = await Promise.all([
      supabase.from("announcements").select("id, body, link, active").order("created_at", { ascending: false }),
      supabase.from("threads").select("id, title, body").eq("pinned", true),
    ]);
    setNotices((n.data as Notice[] | null) ?? []);
    setPinned((p.data as Pinned[] | null) ?? []);
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const add = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const { error } = await supabase
      .from("announcements")
      .insert({ body: body.trim(), link: link.trim() || null, active: true });
    if (error) {
      setError("That did not save. A link must start with / or https://");
      return;
    }
    setBody("");
    setLink("");
    await load();
  };

  return (
    <div className="mt-8 grid gap-12 lg:grid-cols-2">
      <section>
        <h2 className="display text-3xl">Announcement banner</h2>
        <p className="mt-1 text-dim">
          A line across the top of every page. The newest active one shows. It takes a minute or two to appear.
        </p>
        <form onSubmit={add} className="card mt-6 grid gap-4 p-6">
          <label className="font-semibold">
            Message
            <input
              className={`${input} mt-2`}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              maxLength={200}
              placeholder="Squad night moved to Saturday this week"
            />
          </label>
          <label className="font-semibold">
            Link (optional)
            <input
              className={`${input} mt-2`}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="/events"
            />
          </label>
          <button type="submit" className="btn-main justify-self-start">
            Post announcement
          </button>
          {error && (
            <p className="text-peach" role="alert">
              {error}
            </p>
          )}
        </form>
        <ul className="mt-4 grid gap-3">
          {notices?.map((n) => (
            <li key={n.id} className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <span className={n.active ? "" : "text-dim line-through"}>{n.body}</span>
              <span className="flex gap-4">
                <button
                  type="button"
                  className="text-link text-sm"
                  onClick={async () => {
                    await supabase.from("announcements").update({ active: !n.active }).eq("id", n.id);
                    await load();
                  }}
                >
                  {n.active ? "Switch off" : "Switch on"}
                </button>
                <button
                  type="button"
                  className="text-link text-sm"
                  onClick={async () => {
                    await supabase.from("announcements").delete().eq("id", n.id);
                    await load();
                  }}
                >
                  Delete
                </button>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="display text-3xl">Pinned posts</h2>
        <p className="mt-1 text-dim">
          Pinned posts sit at the top of the feed. To pin one, open the feed and use the Pin button on the post.
        </p>
        {pinned.length === 0 ? (
          <p className="card mt-6 p-5 text-dim">Nothing is pinned.</p>
        ) : (
          <ul className="mt-6 grid gap-3">
            {pinned.map((p) => (
              <li key={p.id} className="card flex flex-wrap items-center justify-between gap-3 px-5 py-3">
                <Link href={`/community/${p.id}`} className="line-clamp-1 hover:underline">
                  {p.title || p.body || "Photo post"}
                </Link>
                <button
                  type="button"
                  className="text-link text-sm"
                  onClick={async () => {
                    await supabase.from("threads").update({ pinned: false }).eq("id", p.id);
                    await load();
                  }}
                >
                  Unpin
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// Audit log ------------------------------------------------------------------------

type Entry = { id: number; actor_name: string; action: string; subject: string; detail: string; created_at: string };

export function AuditLog() {
  const [entries, setEntries] = useState<Entry[] | null>(null);

  useEffect(() => {
    let live = true;
    supabase
      .from("admin_audit")
      .select("id, actor_name, action, subject, detail, created_at")
      .order("created_at", { ascending: false })
      .limit(200)
      .then(({ data }) => {
        if (live) setEntries((data as Entry[] | null) ?? []);
      });
    return () => {
      live = false;
    };
  }, []);

  const stamp = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  if (entries === null) return <p className="text-dim">Loading the log...</p>;
  if (entries.length === 0)
    return (
      <p className="card max-w-2xl p-6 text-dim">
        Nothing recorded yet. Role changes, suspensions, removals, pins and announcements will appear here as they
        happen.
      </p>
    );

  return (
    <ol className="grid max-w-4xl gap-2">
      {entries.map((e) => (
        <li key={e.id} className="card grid gap-x-6 gap-y-1 px-5 py-3 sm:grid-cols-[9.5rem_1fr]">
          <span className="text-sm text-dim">{stamp.format(new Date(e.created_at))}</span>
          <span>
            <span className="font-semibold">{e.actor_name}</span>: {e.action.toLowerCase()}
            {e.subject && <span className="text-dim">. {e.subject}</span>}
            {e.detail && <span className="block text-sm text-dim">{e.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
