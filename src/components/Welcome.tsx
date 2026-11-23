"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { channelLabel, type Channel } from "@/lib/data";
import { isFoundingMember } from "@/lib/founding";
import { removeImage, uploadImage } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import { useMember, type Member } from "@/lib/useMember";
import { RsvpButton } from "./RsvpButton";
import { Character, type Who } from "./Character";
import { Seal } from "./Seal";
import { Avatar } from "./social";

type World = "gaming" | "anime" | "tabletop";
type QuickTitle = { slug: string; name: string; kind: string; channel: Channel };
type NextEvent = { slug: string; title: string; starts_at: string; location: string };

const worlds: { id: World; line: string }[] = [
  { id: "gaming", line: "Squad nights, backlog club, brackets" },
  { id: "anime", line: "Watch parties and seasonal arguments" },
  { id: "tabletop", line: "Campaigns, one-shots, dice" },
];
const field = "mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim";
const steps = ["Welcome", "Make it yours", "Jump in", "Say hi"];
function StepHead({ who, title, children }: { who: Who; title: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-5">
      <div>
        <h1 className="display text-4xl sm:text-5xl">{title}</h1>
        <p className="mt-3 text-lg text-dim">{children}</p>
      </div>
      <Character who={who} className="w-24 sm:w-36" />
    </div>
  );
}

const after = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

export function Welcome() {
  const router = useRouter();
  const { member, ready } = useMember();
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<World[]>([]);

  // Decided once, when the page opens: finishing the flow below must not trip it.
  const [arrivedDone, setArrivedDone] = useState<boolean | null>(null);
  if (ready && member && arrivedDone === null) setArrivedDone(member.onboarded);
  const alreadyDone = arrivedDone === true;

  useEffect(() => {
    if (ready && !member) router.replace("/account");
    else if (alreadyDone) router.replace("/community");
  }, [ready, member, alreadyDone, router]);

  if (!member || alreadyDone) return <p className="text-dim">One moment...</p>;

  // welcome_step records how far each member got, for the admin's funnel.
  const finish = async (to: string, completed = false) => {
    await supabase.from("profiles").update({ onboarded_at: new Date().toISOString() }).eq("id", member.id);
    if (completed) await supabase.from("profiles").update({ welcome_step: 4 }).eq("id", member.id);
    router.push(to);
  };
  const next = () => {
    supabase
      .from("profiles")
      .update({ welcome_step: step + 1 })
      .eq("id", member.id)
      // Only ever forwards: reloading mid-flow must not lower the furthest step reached.
      .lt("welcome_step", step + 1)
      .then(() => {});
    setStep(step + 1);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center justify-between gap-4">
        <ol className="flex gap-2" aria-label="Welcome steps">
          {steps.map((label, i) => (
            <li
              key={label}
              aria-current={i === step ? "step" : undefined}
              aria-label={`Step ${i + 1} of ${steps.length}: ${label}`}
              className={`h-2 w-10 rounded-full ${i <= step ? "bg-lavender" : "bg-card-edge"}`}
            />
          ))}
        </ol>
        {step > 0 && (
          <button type="button" className="text-link text-sm" onClick={() => finish("/community")}>
            Skip the rest
          </button>
        )}
      </div>

      {step === 0 && <Hello member={member} onNext={next} />}
      {step === 1 && <MakeItYours member={member} picked={picked} setPicked={setPicked} onNext={next} />}
      {step === 2 && <JumpIn member={member} picked={picked} onNext={next} />}
      {step === 3 && <SayHi member={member} picked={picked} onDone={(to) => finish(to, true)} />}
    </div>
  );
}

function Hello({ member, onNext }: { member: Member; onNext: () => void }) {
  return (
    <section className="mt-8 text-center">
      <Seal className="mx-auto w-full max-w-[20rem]" />
      <div className="seal-fade" style={after(1)}>
        <h1 className="display mt-8 text-4xl sm:text-6xl">Welcome, {member.name}.</h1>
        <p className="mt-4 text-xl leading-relaxed text-dim">
          You are one of us now. This place belongs to the people in it, and that includes you.
        </p>
        {isFoundingMember(member.joined) && (
          <p className="mx-auto mt-6 max-w-md rounded-xl border border-butter/50 bg-room px-5 py-4 text-butter">
            You got here early, which makes you a founding member. Your profile will say so for good.
          </p>
        )}
        <button type="button" className="btn-main mt-8" onClick={onNext}>
          Come on in
        </button>
      </div>
    </section>
  );
}

function MakeItYours({
  member,
  picked,
  setPicked,
  onNext,
}: {
  member: Member;
  picked: World[];
  setPicked: (next: World[]) => void;
  onNext: () => void;
}) {
  const [avatar, setAvatar] = useState<string | null>(null);
  const [bio, setBio] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    supabase
      .from("profiles")
      .select("bio, avatar_path, worlds")
      .eq("id", member.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!live || !data) return;
        setBio(data.bio ?? "");
        setAvatar(data.avatar_path ?? null);
        if (data.worlds?.length) setPicked(data.worlds as World[]);
      });
    return () => {
      live = false;
    };
  }, [member.id, setPicked]);

  const changePhoto = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const path = await uploadImage(member.id, file, 400);
      const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", member.id);
      if (error) throw error;
      if (avatar) await removeImage(avatar);
      setAvatar(path);
    } catch {
      setError("That photo did not upload. Use a JPG, PNG or WebP.");
    }
    setBusy(false);
  };

  const save = async () => {
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ bio: bio.trim(), worlds: picked }).eq("id", member.id);
    setBusy(false);
    if (error) setError("That did not save. Try again in a moment.");
    else onNext();
  };

  const toggle = (id: World) => setPicked(picked.includes(id) ? picked.filter((w) => w !== id) : [...picked, id]);

  return (
    <section className="mt-10">
      <StepHead who="cat" title="Make it yours">
        So the crew knows who just walked in. All of it can be changed later.
      </StepHead>

      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Avatar name={member.name} path={avatar} size="lg" />
        <label className="btn-soft cursor-pointer">
          {avatar ? "Change photo" : "Add a photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(e) => changePhoto(e.target.files?.[0])}
          />
        </label>
      </div>

      <label className="mt-8 block font-semibold">
        A line about you
        <textarea
          className={field}
          rows={2}
          maxLength={300}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Support main. Sub over dub. Always plays the bard."
        />
      </label>

      <fieldset className="mt-8">
        <legend className="font-semibold">Which worlds are you into?</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {worlds.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={picked.includes(w.id)}
              onClick={() => toggle(w.id)}
              className={`card ch-${w.id} p-4 text-left transition-colors ${
                picked.includes(w.id) ? "!border-[var(--ch)] !bg-room" : ""
              }`}
            >
              <span className="chip">{channelLabel[w.id]}</span>
              <span className="mt-2 block text-sm text-dim">{w.line}</span>
              <span className="mt-3 block text-sm font-semibold text-ink">
                {picked.includes(w.id) ? "Picked" : "Tap to pick"}
              </span>
            </button>
          ))}
        </div>
      </fieldset>

      <button type="button" className="btn-main mt-8" onClick={save} disabled={busy}>
        {busy ? "Saving..." : "Next"}
      </button>
      {error && (
        <p className="mt-3 text-peach" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}

function QuickRate({ title, memberId }: { title: QuickTitle; memberId: string }) {
  const [score, setScore] = useState(0);

  const pick = async (n: number) => {
    const before = score;
    const next = score === n ? 0 : n;
    setScore(next);
    const { error } = next
      ? await supabase
          .from("ratings")
          .upsert({ title_slug: title.slug, user_id: memberId, score: next, updated_at: new Date().toISOString() })
      : await supabase.from("ratings").delete().eq("title_slug", title.slug).eq("user_id", memberId);
    if (error) setScore(before);
  };

  return (
    <li className={`card ch-${title.channel} p-5`}>
      <p className="display text-xl">{title.name}</p>
      <p className="text-sm text-dim">{title.kind}</p>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label={`Your score for ${title.name}, 1 to 10`}>
        {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            className="rate-dot"
            data-on={n <= score}
            aria-pressed={score === n}
            aria-label={`${n} out of 10`}
            onClick={() => pick(n)}
          >
            {n}
          </button>
        ))}
      </div>
    </li>
  );
}

function JumpIn({ member, picked, onNext }: { member: Member; picked: World[]; onNext: () => void }) {
  const [titles, setTitles] = useState<QuickTitle[]>([]);
  const [event, setEvent] = useState<NextEvent | null>(null);

  useEffect(() => {
    let live = true;
    supabase
      .from("titles")
      .select("slug, name, kind, channel")
      .eq("published", true)
      .order("staff_score", { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (!live || !data) return;
        const all = data as QuickTitle[];
        const mine = all.filter((t) => picked.includes(t.channel as World));
        setTitles([...mine, ...all.filter((t) => !mine.includes(t))].slice(0, 3));
      });
    supabase
      .from("events")
      .select("slug, title, starts_at, location")
      .eq("published", true)
      .gte("starts_at", new Date().toISOString())
      .order("starts_at")
      .limit(1)
      .then(({ data }) => {
        if (live) setEvent((data?.[0] as NextEvent | undefined) ?? null);
      });
    return () => {
      live = false;
    };
  }, [picked]);

  const when =
    event &&
    `${new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      hour: "numeric",
      timeZone: "America/New_York",
    }).format(new Date(event.starts_at))} Eastern`;

  return (
    <section className="mt-10">
      <StepHead who="wolf" title="Jump in">
        Two numbers sit on every title here: ours and yours. Score anything you know. Skip what you do not.
      </StepHead>

      <ul className="mt-6 grid gap-4">
        {titles.map((t) => (
          <QuickRate key={t.slug} title={t} memberId={member.id} />
        ))}
      </ul>

      {event && (
        <div className="card mt-8 p-5">
          <p className="text-sm text-dim">Next on the calendar</p>
          <p className="display mt-1 text-2xl">{event.title}</p>
          <p className="mt-1 text-ink">
            {when}. {event.location}
          </p>
          <RsvpButton slug={event.slug} going={0} />
        </div>
      )}

      <button type="button" className="btn-main mt-8" onClick={onNext}>
        Next
      </button>
    </section>
  );
}

function SayHi({ member, picked, onDone }: { member: Member; picked: World[]; onDone: (to: string) => void }) {
  const into = picked.length ? picked.map((w) => channelLabel[w].toLowerCase()).join(" and ") : "a bit of everything";
  const [body, setBody] = useState(`New here. I'm ${member.name}, mostly into ${into}. Right now I'm into `);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const post = async () => {
    if (!body.trim()) return;
    setBusy(true);
    const { error } = await supabase
      .from("threads")
      .insert({ channel: picked[0] ?? "offtopic", body: body.trim(), user_id: member.id });
    if (error) {
      setError("That did not post. Try again, or skip it for now.");
      setBusy(false);
      return;
    }
    onDone("/community");
  };

  return (
    <section className="mt-10">
      <StepHead who="captain" title="Say hi">
        Finish the sentence and post it to the feed. The crew will find you, and a GG or two usually follows.
      </StepHead>
      <textarea
        className={field}
        rows={4}
        maxLength={5000}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        aria-label="Your first post"
      />
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" className="btn-main" onClick={post} disabled={busy || !body.trim()}>
          {busy ? "Posting..." : "Post it and finish"}
        </button>
        <button type="button" className="btn-soft" onClick={() => onDone("/community")} disabled={busy}>
          Maybe later
        </button>
      </div>
      {error && (
        <p className="mt-3 text-peach" role="alert">
          {error}
        </p>
      )}
      <p className="mt-8 text-sm text-dim">
        You can change your photo, name and bio any time from{" "}
        <Link href="/account" className="text-link">
          your account
        </Link>
        .
      </p>
    </section>
  );
}
