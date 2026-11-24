"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ago } from "@/lib/ago";
import { channelLabel, type Channel } from "@/lib/data";
import { mediaUrl, removeImage, uploadImage } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import { isAdmin, useMember, type Member } from "@/lib/useMember";
import { Chip } from "./cards";
import { Comments } from "./Comments";
import { useAsk } from "./Dialogs";
import { Avatar, GgButton, ReportButton, useBlocks } from "./social";

type Row = {
  id: number;
  channel: Channel;
  title: string | null;
  body: string;
  image_path: string | null;
  pinned: boolean;
  edited_at: string | null;
  user_id: string;
  created_at: string;
  profiles: { display_name: string; avatar_path: string | null; role: string } | null;
};
type Item = Row & { replies: number; fans: string[] };

const fields =
  "id, channel, title, body, image_path, pinned, edited_at, user_id, created_at, profiles!threads_user_id_fkey(display_name, avatar_path, role)";
const channels: Channel[] = ["gaming", "anime", "tabletop", "offtopic"];
const field = "w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim";
const PAGE = 20;

async function fetchFeed(options: {
  limit: number;
  userId?: string;
  id?: number;
  before?: string;
  pinnedFirst?: boolean;
}): Promise<Item[]> {
  let query = supabase.from("threads").select(fields);
  if (options.pinnedFirst) query = query.order("pinned", { ascending: false });
  query = query.order("created_at", { ascending: false }).limit(options.limit);
  if (options.userId) query = query.eq("user_id", options.userId);
  if (options.id) query = query.eq("id", options.id);
  if (options.before) query = query.lt("created_at", options.before);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  const rows = (data as unknown as Row[] | null) ?? [];
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id);
  const [counts, reactions] = await Promise.all([
    supabase.from("thread_reply_counts").select("thread_id, replies").in("thread_id", ids),
    supabase.from("thread_reactions").select("thread_id, user_id").in("thread_id", ids),
  ]);
  return rows.map((row) => ({
    ...row,
    replies: (counts.data?.find((c) => c.thread_id === row.id)?.replies as number | undefined) ?? 0,
    fans: (reactions.data ?? []).filter((r) => r.thread_id === row.id).map((r) => r.user_id as string),
  }));
}

async function toggleGg(item: Item, memberId: string) {
  const had = item.fans.includes(memberId);
  const { error } = had
    ? await supabase.from("thread_reactions").delete().eq("thread_id", item.id).eq("user_id", memberId)
    : await supabase.from("thread_reactions").insert({ thread_id: item.id, user_id: memberId });
  if (error) return item;
  return { ...item, fans: had ? item.fans.filter((id) => id !== memberId) : [...item.fans, memberId] };
}

// The shared timeline. With a limit it is the short version for the home page;
// with a userId it is one member's posts.
export function Feed({ limit, userId, composer }: { limit?: number; userId?: string; composer?: boolean }) {
  const { member, ready } = useMember();
  const { blocked, block } = useBlocks(member?.id);
  const [items, setItems] = useState<Item[] | null>(null);
  const [more, setMore] = useState(false);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<Channel | "all">("all");
  const size = limit ?? PAGE;

  const load = useCallback(async () => {
    try {
      const first = await fetchFeed({ limit: size, userId, pinnedFirst: !userId });
      setItems(first);
      setMore(!limit && first.length === size);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [limit, size, userId]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const loadMore = async () => {
    const last = items?.at(-1);
    if (!last) return;
    let next: Item[];
    try {
      next = await fetchFeed({ limit: size, userId, before: last.created_at });
    } catch {
      // The button stays, so another tap tries again.
      return;
    }
    const have = new Set(items?.map((i) => i.id));
    setItems([...(items ?? []), ...next.filter((i) => !have.has(i.id))]);
    setMore(next.length === size);
  };

  const replace = (next: Item) => setItems((current) => current?.map((i) => (i.id === next.id ? next : i)) ?? null);
  const shown = items?.filter((i) => !blocked.has(i.user_id) && (filter === "all" || i.channel === filter));

  return (
    <div>
      {composer &&
        ready &&
        (member ? (
          <Composer member={member} onPosted={load} />
        ) : (
          <p className="inline-block rounded-lg bg-room px-4 py-2 text-dim">
            <Link href="/account" className="text-link">
              Log in or join
            </Link>{" "}
            to post.
          </p>
        ))}

      {composer && (
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter the feed">
          {(["all", ...channels] as const).map((c) => (
            <button key={c} type="button" className="tab" aria-pressed={filter === c} onClick={() => setFilter(c)}>
              {c === "all" ? "All" : channelLabel[c]}
            </button>
          ))}
        </div>
      )}

      {failed && !shown ? (
        <div className="card mt-8 p-7">
          <p className="text-dim">The feed did not load. Check your connection and try again.</p>
          <button type="button" className="btn-soft mt-4" onClick={load}>
            Try again
          </button>
        </div>
      ) : !shown ? (
        <p className="mt-8 text-dim">Loading the feed...</p>
      ) : shown.length === 0 ? (
        <div className="card mt-8 p-7 text-dim">
          {userId ? (
            <p>No posts yet.</p>
          ) : composer ? (
            <p>Nothing here yet. Say something and start it off.</p>
          ) : (
            <p>
              The feed is quiet.{" "}
              <Link href="/community" className="text-link">
                Post the first thing.
              </Link>
            </p>
          )}
        </div>
      ) : (
        <ul className="mt-6 grid gap-5">
          {shown.map((item) => (
            <li key={item.id}>
              <FeedPost
                item={item}
                member={member}
                onChange={replace}
                onRemoved={() => setItems((current) => current?.filter((i) => i.id !== item.id) ?? null)}
                onBlock={() => block(item.user_id)}
              />
            </li>
          ))}
        </ul>
      )}

      {more && (
        <button type="button" className="btn-soft mt-6" onClick={loadMore}>
          Show older posts
        </button>
      )}
    </div>
  );
}

function FeedPost({
  item,
  member,
  full,
  onChange,
  onRemoved,
  onBlock,
}: {
  item: Item;
  member: Member | null;
  full?: boolean;
  onChange: (next: Item) => void;
  onRemoved: () => void;
  onBlock: () => void;
}) {
  const name = item.profiles?.display_name ?? "Member";
  const mine = member?.id === item.user_id;
  const canRemove = mine || (!!member && member.role !== "member");
  const [needLogin, setNeedLogin] = useState(false);
  const [editFailed, setEditFailed] = useState(false);
  const ask = useAsk();

  const gg = async () => {
    if (!member) {
      setNeedLogin(true);
      return;
    }
    onChange(await toggleGg(item, member.id));
  };

  const pin = async () => {
    const { error } = await supabase.from("threads").update({ pinned: !item.pinned }).eq("id", item.id);
    if (!error) onChange({ ...item, pinned: !item.pinned });
  };

  const edit = async () => {
    // If the save fails the box opens again with what was typed, so nothing is lost.
    let typed = item.body;
    for (;;) {
      const answer = await ask({
        title: "Edit your post",
        body: typed === item.body ? undefined : "That edit did not save. Your changes are still here.",
        confirm: "Save",
        fields: [
          {
            name: "body",
            label: "Your post",
            value: typed,
            multiline: true,
            maxLength: 5000,
            required: !item.image_path,
          },
        ],
      });
      if (!answer) return;
      const body = answer.body.trim();
      if (body === item.body.trim()) return;
      // A suspended account matches no rows and gets no error, so the saved row is asked for.
      const { data, error } = await supabase.from("threads").update({ body }).eq("id", item.id).select("id");
      if (!error && data?.length) {
        setEditFailed(false);
        onChange({ ...item, body, edited_at: new Date().toISOString() });
        return;
      }
      setEditFailed(true);
      typed = body;
    }
  };

  const remove = async () => {
    const sure = await ask({
      title: "Remove this post?",
      body: "It is deleted for everyone, along with its replies. This cannot be undone.",
      confirm: "Remove",
      danger: true,
    });
    if (!sure) return;
    const { error } = await supabase.from("threads").delete().eq("id", item.id);
    if (error) return;
    if (mine && item.image_path) await removeImage(item.image_path);
    onRemoved();
  };

  return (
    <article className={`card ch-${item.channel} p-5 sm:p-6`}>
      <div className="flex items-center gap-3">
        <Avatar name={name} path={item.profiles?.avatar_path} />
        <div className="min-w-0">
          <Link href={`/members/${item.user_id}`} className="font-semibold text-ink hover:underline">
            {name}
          </Link>
          <p className="text-sm text-dim">
            {ago(item.created_at)}
            {item.edited_at && ", edited"}
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-x-4">
          {item.pinned && <span className="text-sm font-semibold text-butter">Pinned</span>}
          <Chip channel={item.channel} />
        </div>
      </div>

      {item.title &&
        (full ? (
          <h1 className="display mt-4 text-3xl sm:text-4xl">{item.title}</h1>
        ) : (
          <h3 className="display mt-4 text-2xl">{item.title}</h3>
        ))}
      {item.body.trim() && (
        <p className="mt-3 whitespace-pre-line break-words text-lg leading-relaxed">{item.body}</p>
      )}
      {item.image_path && (
        // eslint-disable-next-line @next/next/no-img-element -- already resized on upload
        <img
          src={mediaUrl(item.image_path)}
          alt={`Photo posted by ${name}`}
          loading="lazy"
          className="mt-4 max-h-[36rem] w-full rounded-xl bg-room object-contain"
        />
      )}

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
        <GgButton count={item.fans.length} on={!!member && item.fans.includes(member.id)} onToggle={gg} />
        {!full && (
          <Link href={`/community/${item.id}`} className="text-link text-sm">
            {item.replies} {item.replies === 1 ? "reply" : "replies"}
          </Link>
        )}
        <span className="ml-auto flex flex-wrap items-center gap-4">
          {member && !mine && <ReportButton type="thread" id={item.id} memberId={member.id} />}
          {member && !mine && (item.profiles?.role ?? "member") === "member" && (
            <button type="button" className="text-link text-sm" onClick={onBlock}>
              Block
            </button>
          )}
          {isAdmin(member?.role) && (
            <button type="button" className="text-link text-sm" onClick={pin}>
              {item.pinned ? "Unpin" : "Pin"}
            </button>
          )}
          {mine && (
            <button type="button" className="text-link text-sm" onClick={edit}>
              Edit
            </button>
          )}
          {canRemove && (
            <button type="button" className="text-link text-sm" onClick={remove}>
              Remove
            </button>
          )}
        </span>
      </div>
      {editFailed && (
        <p className="mt-3 text-sm text-peach" role="alert">
          That edit did not save. A suspended account cannot edit. Otherwise, try again in a moment.
        </p>
      )}
      {needLogin && !member && (
        <p className="mt-3 text-sm text-dim">
          <Link href="/account" className="text-link">
            Log in or join
          </Link>{" "}
          to react.
        </p>
      )}
    </article>
  );
}

function Composer({ member, onPosted }: { member: Member; onPosted: () => void }) {
  const [body, setBody] = useState("");
  const [channel, setChannel] = useState<Channel>("gaming");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const picker = useRef<HTMLInputElement>(null);

  const choose = (file: File | null) => {
    if (preview) URL.revokeObjectURL(preview);
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : "");
    if (!file && picker.current) picker.current.value = "";
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!body.trim() && !photo) return;
    setBusy(true);
    setError("");
    try {
      const image_path = photo ? await uploadImage(member.id, photo, 1600) : null;
      const { error } = await supabase
        .from("threads")
        .insert({ channel, body: body.trim(), image_path, user_id: member.id });
      if (error) {
        if (image_path) await removeImage(image_path);
        throw error;
      }
      setBody("");
      choose(null);
      onPosted();
    } catch {
      setError(
        "That did not post. Check the photo is a JPG, PNG or WebP and try again. A suspended account cannot post.",
      );
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="card grid gap-4 p-5 sm:p-6">
      <div className="flex gap-3">
        <div className="hidden sm:block">
          <Avatar name={member.name} />
        </div>
        <textarea
          className={field}
          rows={3}
          maxLength={5000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={`What are you playing, watching or rolling, ${member.name}?`}
          aria-label="Write a post"
        />
      </div>

      {preview && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
          <img src={preview} alt="The photo you picked" className="max-h-72 rounded-xl object-contain" />
          <button type="button" className="text-link mt-2 text-sm" onClick={() => choose(null)}>
            Remove photo
          </button>
        </div>
      )}

      <div className="flex items-center gap-2 sm:gap-3">
        <select
          className="min-w-0 rounded-lg border border-card-edge bg-room px-2 py-2.5 text-ink sm:px-3"
          value={channel}
          onChange={(e) => setChannel(e.target.value as Channel)}
          aria-label="Channel"
        >
          {channels.map((c) => (
            <option key={c} value={c}>
              {channelLabel[c]}
            </option>
          ))}
        </select>
        <label className="btn-soft cursor-pointer whitespace-nowrap !px-4 !py-2.5">
          {photo ? "Change" : "Photo"}
          <input
            ref={picker}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => choose(e.target.files?.[0] ?? null)}
          />
        </label>
        <button type="submit" className="btn-main ml-auto !px-5 !py-2.5" disabled={busy || (!body.trim() && !photo)}>
          {busy ? "Posting..." : "Post"}
        </button>
      </div>
      {error && (
        <p className="text-peach" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}

// One post on its own page, with its replies.
export function PostView({ id }: { id: string }) {
  const router = useRouter();
  const { member } = useMember();
  const { blocked, block } = useBlocks(member?.id);
  const [item, setItem] = useState<Item | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const valid = /^\d+$/.test(id);

  useEffect(() => {
    if (!valid) return;
    let live = true;
    fetchFeed({ limit: 1, id: Number(id) })
      .then((found) => {
        if (!live) return;
        setItem(found[0] ?? null);
        setFailed(false);
      })
      .catch(() => {
        if (live) setFailed(true);
      });
    return () => {
      live = false;
    };
  }, [id, valid, attempt]);

  const author = item?.profiles?.display_name;
  useEffect(() => {
    if (author) document.title = `Post by ${author} | Nerddom United`;
  }, [author]);

  if (valid && failed && !item)
    return (
      <div className="card mt-8 p-7">
        <p className="text-dim">This post did not load. Check your connection and try again.</p>
        <button type="button" className="btn-soft mt-4" onClick={() => setAttempt((n) => n + 1)}>
          Try again
        </button>
      </div>
    );

  if (valid && item === undefined) return <p className="mt-8 text-dim">Loading...</p>;

  if (!valid || !item || blocked.has(item.user_id))
    return (
      <div className="mt-8">
        <h1 className="display text-4xl">This post is gone.</h1>
        <p className="mt-3 text-dim">It may have been removed, or the link is wrong.</p>
      </div>
    );

  return (
    <div className="mt-6">
      <FeedPost
        item={item}
        member={member}
        full
        onChange={setItem}
        onRemoved={() => router.push("/community")}
        onBlock={() => block(item.user_id)}
      />
      <Comments kind="thread" target={id} heading="Replies" />
    </div>
  );
}
