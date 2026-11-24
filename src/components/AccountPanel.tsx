"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { explainAuthError } from "@/lib/authErrors";
import { removeImage, uploadImage } from "@/lib/media";
import { supabase } from "@/lib/supabase";
import { isAdmin, useMember } from "@/lib/useMember";
import { BlockedList } from "./BlockedList";
import { CheckEmail } from "./CheckEmail";
import { DeleteAccount } from "./DeleteAccount";
import { Avatar } from "./social";

const field = "mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink placeholder:text-dim";

export function AccountPanel() {
  const router = useRouter();
  const { member, ready } = useMember();
  const [mode, setMode] = useState<"join" | "login" | "forgot">("join");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // True between "Create account" and the emailed link being opened.
  const [waiting, setWaiting] = useState(false);

  // A "Log in" link elsewhere on the site lands here with #login.
  useEffect(() => {
    const fromHash = () => {
      if (window.location.hash === "#login") setMode("login");
    };
    const fromHeader = (event: Event) => {
      const wanted = (event as CustomEvent<"join" | "login">).detail;
      setMode(wanted);
      setError("");
      setNotice("");
    };
    const first = setTimeout(fromHash, 0);
    window.addEventListener("hashchange", fromHash);
    window.addEventListener("nu-account-mode", fromHeader);
    return () => {
      clearTimeout(first);
      window.removeEventListener("hashchange", fromHash);
      window.removeEventListener("nu-account-mode", fromHeader);
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/account/reset`,
      });
      if (error) setError(explainAuthError(error));
      else setNotice(`If ${email} has an account, a reset link is on its way. It can take a minute.`);
    } else if (mode === "join") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: name.trim() },
          emailRedirectTo: `${window.location.origin}/account`,
        },
      });
      if (error) setError(explainAuthError(error));
      else if (!data.session) {
        // For an email that already has an account, the login system answers as
        // if it worked and sends nothing, so the person would wait for an email
        // that never comes. The stand-in user it returns has no sign-in
        // methods attached, which is how it is told apart here.
        if (data.user?.identities?.length === 0) {
          setMode("login");
          setPassword("");
          setError("There is already an account with that email. Log in here, or use Forgot password.");
        } else setWaiting(true);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setError(explainAuthError(error));
    }

    setBusy(false);
  };

  const switchTo = (next: "join" | "login" | "forgot") => {
    setMode(next);
    setError("");
    setNotice("");
  };

  // First time in: new members go through the welcome before the settings form.
  const fresh = !!member && !member.onboarded;
  useEffect(() => {
    if (fresh) router.replace("/welcome");
  }, [fresh, router]);

  if (!ready || fresh) return <p className="text-dim">Checking who you are...</p>;

  if (member) return <SignedIn key={member.id} id={member.id} name={member.name} role={member.role} />;

  if (waiting)
    return (
      <CheckEmail
        email={email}
        password={password}
        onChangeEmail={() => {
          setWaiting(false);
          setPassword("");
        }}
      />
    );

  return (
    <div className="card max-w-xl p-7 sm:p-9">
      <div className="flex gap-2" role="group" aria-label="Create an account or log in">
        <button type="button" className="tab" aria-pressed={mode === "join"} onClick={() => switchTo("join")}>
          Create account
        </button>
        <button type="button" className="tab" aria-pressed={mode !== "join"} onClick={() => switchTo("login")}>
          Log in
        </button>
      </div>

      {mode === "forgot" && (
        <p className="mt-6 text-dim">
          Enter the email you signed up with. We will send a link that lets you choose a new password.
        </p>
      )}
      {mode === "join" && (
        <p className="mt-6 leading-relaxed text-dim">
          One account for the site and the app. Post, score what you play and watch, vote, and save your seat at
          game night. It takes about a minute.
        </p>
      )}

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
        {mode !== "forgot" && (
          <label className="font-semibold">
            <span className="flex items-baseline justify-between gap-4">
              Password
              <button
                type="button"
                className="text-link text-sm font-normal"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((on) => !on)}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </span>
            <input
              className={field}
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete={mode === "join" ? "new-password" : "current-password"}
            />
            {mode === "join" && <span className="mt-2 block text-sm font-normal text-dim">At least 8 characters.</span>}
          </label>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <button type="submit" className="btn-main" disabled={busy}>
            {busy
              ? "One moment..."
              : mode === "join"
                ? "Create account"
                : mode === "forgot"
                  ? "Send reset link"
                  : "Log in"}
          </button>
          {mode === "login" && (
            <button type="button" className="text-link" onClick={() => switchTo("forgot")}>
              Forgot password?
            </button>
          )}
          {mode === "forgot" && (
            <button type="button" className="text-link" onClick={() => switchTo("login")}>
              Back to log in
            </button>
          )}
        </div>

        <p className="min-h-6" aria-live="polite">
          {error && <span className="text-peach">{error}</span>}
          {notice && <span className="text-mint">{notice}</span>}
        </p>
        {mode === "join" && (
          <p className="text-sm text-dim">
            You must be 18 or older to join. By creating an account you agree to how we handle your data, set out on
            the{" "}
            <Link href="/privacy" className="text-link">
              privacy page
            </Link>
            .
          </p>
        )}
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
    const wanted = draft.trim();
    if (wanted.length < 2) {
      setMessage("Use a display name of at least 2 letters or numbers.");
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: wanted, bio: bio.trim(), favorites: favorites.trim() })
      .eq("id", id);
    if (error) setMessage("That did not save. Try again in a moment.");
    else {
      setDraft(wanted);
      setMessage("Profile saved.");
      // The header and this page read the name from the same place.
      window.dispatchEvent(new Event("nu-profile-changed"));
    }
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
    <>
    <div className="card max-w-xl p-7 sm:p-9">
      <div className="flex flex-wrap items-center gap-5">
        <Avatar name={name} path={avatar} size="lg" />
        <div>
          <p className="text-dim">Signed in as</p>
          <p className="display mt-1 text-3xl sm:text-4xl">{name}</p>
        </div>
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-4">
        {role !== "member" && <span className="chip capitalize">{role}</span>}
        <Link href={`/members/${id}`} className="text-link">
          View my profile
        </Link>
        {role !== "member" && (
          <Link href="/staff" className="text-link">
            Open the staff desk
          </Link>
        )}
        {isAdmin(role) && (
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
          <Link href="/account/reset" className="text-link self-center">
            Change password
          </Link>
        </div>
        <p className="min-h-6 text-dim" aria-live="polite">
          {message}
        </p>
      </form>
    </div>
    <BlockedList memberId={id} />
    <DeleteAccount memberId={id} name={name} role={role} />
    </>
  );
}
