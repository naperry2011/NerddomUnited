"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { explainAuthError } from "@/lib/authErrors";
import { arrivedWithExpiredLink, supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";

const field = "mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink";

// Choosing a new password. People arrive here from the emailed reset link,
// which signs them in, or from "Change password" on their account.
export function ResetPassword() {
  const router = useRouter();
  const { member, ready } = useMember();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (password !== again) {
      setError("Those two passwords do not match. Type them again.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setError(explainAuthError(error));
      return;
    }
    setDone(true);
    setTimeout(() => router.push("/account"), 1600);
  };

  if (!ready) return <p className="text-dim">Checking your link...</p>;

  if (!member)
    return (
      <div className="card max-w-xl p-7 sm:p-9">
        <h2 className="display text-2xl">
          {arrivedWithExpiredLink ? "That link has expired" : "You need a reset link to get here"}
        </h2>
        <p className="mt-3 text-dim">
          Reset links work once, and only for a short time. Ask for a new one and open it in this browser.
        </p>
        <Link href="/account" className="btn-main mt-6">
          Get a new link
        </Link>
      </div>
    );

  if (done)
    return (
      <div className="card max-w-xl p-7 sm:p-9">
        <h2 className="display text-2xl">Password changed</h2>
        <p className="mt-3 text-dim">You are signed in, {member.name}. Taking you to your account.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="card grid max-w-xl gap-5 p-7 sm:p-9">
      <p className="text-dim">Signed in as {member.name}. Choose a new password for next time.</p>
      <label className="font-semibold">
        New password
        <input
          className={field}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          autoFocus
        />
        <span className="mt-2 block text-sm font-normal text-dim">At least 8 characters.</span>
      </label>
      <label className="font-semibold">
        Type it again
        <input
          className={field}
          type="password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
        />
      </label>
      <button type="submit" className="btn-main justify-self-start" disabled={busy}>
        {busy ? "Saving..." : "Save new password"}
      </button>
      <p className="min-h-6 text-peach" role="alert">
        {error}
      </p>
    </form>
  );
}
