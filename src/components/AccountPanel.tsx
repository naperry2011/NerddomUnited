"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { removeImage, uploadImage } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";
import { Avatar } from "./social";

const field = "mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim";

export function AccountPanel() {
  const router = useRouter();
  const { member, ready } = useMember();
  const [mode, setMode] = useState<"join" | "login">("join");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    if (mode === "join") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/account`,
        },
      });
      if (error) setError(error.message);
      else if (!data.session) {
        setNotice(`Check ${email} for a confirmation link. Open it and you are in.`);
        setPassword("");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(error.message);
    }

    setBusy(false);
  };

  // First time in: new members go through the welcome before the settings form.
  const fresh = !!member && !member.onboarded;
  useEffect(() => {
    if (fresh) router.replace("/welcome");
  }, [fresh, router]);

  if (!ready || fresh) return <p className="text-dim">Checking who you are...</p>;

  if (member) return <SignedIn key={member.id} id={member.id} name={member.name} role={member.role} />;

  return (
    <div className="card max-w-xl p-7 sm:p-9">
      <div className="flex gap-2" role="group" aria-label="Create an account or log in">
        <button type="button" className="tab" aria-pressed={mode === "join"} onClick={() => setMode("join")}>
          Create account
        </button>
        <button type="button" className="tab" aria-pressed={mode === "login"} onClick={() => setMode("login")}>
          Log in
        </button>
      </div>

      <form onSubmit={submit} className="mt-6 grid gap-5">
        {mode === "join" && (
          <label className="font-semibold">
            Display name
            <input
              className={field}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={24}
              autoComplete="nickname"
              placeholder="What the crew calls you"
            />
          </label>
        )}
        <label className="font-semibold">
          Email
          <input
            className={field}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </label>
        <label className="font-semibold">
          Password
          <input
            className={field}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete={mode === "join" ? "new-password" : "current-password"}
          />
          {mode === "join" && <span className="mt-2 block text-sm font-normal text-dim">At least 8 characters.</span>}
        </label>

        <button type="submit" className="btn-main justify-self-start" disabled={busy}>
          {busy ? "One moment..." : mode === "join" ? "Create account" : "Log in"}
        </button>

        <p className="min-h-6" aria-live="polite">
          {error && <span className="text-peach">{error}</span>}
          {notice && <span className="text-mint">{notice}</span>}
        </p>
      </form>
    </div>
  );
}

function SignedIn({ id, name, role }: { id: string; name: string; role: string }) {
  const [draft, setDraft] = useState(name);
  const [bio, setBio] = useState("");
  const [favorites, setFavorites] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [suspended, setSuspended] = useState<{ ends_at: string; reason: string } | null>(null);

  useEffect(() => {
    let live = true;
    supabase
      .from("suspensions")
      .select("ends_at, reason")
      .eq("user_id", id)
      .gt("ends_at", new Date().toISOString())
      .maybeSingle()
      .then(({ data }) => {
        if (live) setSuspended(data ?? null);
      });
    supabase
      .from("profiles")
      .select("bio, favorites, avatar_path")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (!live || !data) return;
        setBio(data.bio ?? "");
        setFavorites(data.favorites ?? "");
        setAvatar(data.avatar_path ?? null);
      });
    return () => {
      live = false;
    };
  }, [id]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: draft.trim(), bio: bio.trim(), favorites: favorites.trim() })
      .eq("id", id);
    setMessage(error ? `That did not save: ${error.message}` : "Profile saved.");
    setBusy(false);
  };

  const changePhoto = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const path = await uploadImage(id, file, 400);
      const { error } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", id);
      if (error) throw error;
      if (avatar) await removeImage(avatar);
      setAvatar(path);
      setMessage("Photo updated.");
    } catch {
      setMessage("That photo did not upload. Use a JPG, PNG or WebP.");
    }
    setBusy(false);
  };

  return (
    <div className="card max-w-xl p-7 sm:p-9">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={name} path={avatar} size="lg" />
        <div>
          <p className="text-dim">Signed in as</p>
          <p className="display mt-1 text-3xl sm:text-4xl">{name}</p>
        </div>
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-4">
        {role !== "member" && <span className="chip">{role === "admin" ? "Admin" : "Staff"}</span>}
        <Link href={`/members/${id}`} className="text-link">
          View my profile
        </Link>
        {role !== "member" && (
          <Link href="/staff" className="text-link">
            Open the staff desk
          </Link>
        )}
        {role === "admin" && (
          <Link href="/admin" className="text-link">
            Open the command center
          </Link>
        )}
      </p>

      {suspended && (
        <p className="mt-5 rounded-lg border border-peach/60 bg-room px-4 py-3 text-peach" role="status">
          Your account cannot post until{" "}
          {new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric" }).format(new Date(suspended.ends_at))}.
          {suspended.reason && ` Reason: ${suspended.reason}`}
        </p>
      )}

      <form onSubmit={save} className="mt-7 grid gap-5">
        <label className="btn-soft cursor-pointer justify-self-start">
          {avatar ? "Change profile photo" : "Add a profile photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={busy}
            onChange={(e) => changePhoto(e.target.files?.[0])}
          />
        </label>
        <label className="font-semibold">
          Display name
          <input
            className={field}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            required
            minLength={2}
            maxLength={24}
          />
        </label>
        <label className="font-semibold">
          About you
          <textarea
            className={field}
            rows={3}
            maxLength={300}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="A line or two for your profile"
          />
        </label>
        <label className="font-semibold">
          Favorites
          <input
            className={field}
            maxLength={200}
            value={favorites}
            onChange={(e) => setFavorites(e.target.value)}
            placeholder="Games, anime, the class you always play"
          />
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="btn-main" disabled={busy}>
            {busy ? "Saving..." : "Save profile"}
          </button>
          <button type="button" className="btn-soft" onClick={() => supabase.auth.signOut()}>
            Sign out
          </button>
        </div>
        <p className="min-h-6 text-dim" aria-live="polite">
          {message}
        </p>
      </form>
    </div>
  );
}
