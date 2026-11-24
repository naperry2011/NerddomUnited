"use client";

import { useEffect, useState } from "react";
import { explainAuthError } from "@/lib/authErrors";
import { supabase } from "@/lib/supabase";
import { Character } from "./Character";

const WAIT = 45;

// The moment after "Create account": what to do, and a way out of every way it
// can go wrong. Opening the link signs this browser in, and the account page
// moves on by itself when that happens.
export function CheckEmail({
  email,
  password,
  onChangeEmail,
}: {
  email: string;
  /** Held in memory on this screen only, so "I have confirmed" can log them in. */
  password: string;
  onChangeEmail: () => void;
}) {
  const [wait, setWait] = useState(WAIT);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((n) => n - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const resend = async () => {
    setBusy(true);
    setNote("");
    setProblem("");
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/account` },
    });
    if (error) setProblem(explainAuthError(error));
    else {
      setNote("Sent again. Give it a minute.");
      setWait(WAIT);
    }
    setBusy(false);
  };

  const confirmed = async () => {
    setBusy(true);
    setNote("");
    setProblem("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error)
      setProblem(
        error.code === "email_not_confirmed"
          ? "Not confirmed yet. Open the link in the email first, then try this again."
          : explainAuthError(error),
      );
    setBusy(false);
  };

  return (
    <div className="card max-w-xl p-7 sm:p-9">
      <div className="flex items-center justify-between gap-5">
        <div>
          <p className="chip">One step left</p>
          <h2 className="display mt-1 text-3xl sm:text-4xl">Check your email</h2>
        </div>
        <Character who="cat" className="w-20 sm:w-28" />
      </div>

      <p className="mt-5 text-lg leading-relaxed">
        We sent a link to <span className="break-all font-semibold text-butter">{email}</span>. Open it and you are
        in. This page moves on by itself.
      </p>

      <ul className="mt-5 grid gap-2 text-dim">
        <li>It can take a minute to arrive.</li>
        <li>Not there? Look in spam or promotions.</li>
        <li>Opened it on another device? Come back here and press the button below.</li>
        <li>Joined with this email before? No new link is sent. Go back and log in instead.</li>
      </ul>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-main" onClick={confirmed} disabled={busy}>
          I have confirmed
        </button>
        <button type="button" className="btn-soft" onClick={resend} disabled={busy || wait > 0}>
          {wait > 0 ? `Resend in ${wait}s` : "Resend the email"}
        </button>
      </div>

      <p className="mt-4 min-h-6" aria-live="polite">
        {problem && <span className="text-peach">{problem}</span>}
        {note && <span className="text-mint">{note}</span>}
      </p>

      <button type="button" className="text-link mt-2" onClick={onChangeEmail}>
        Wrong address? Use a different email
      </button>
    </div>
  );
}
