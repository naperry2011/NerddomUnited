"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";
import { isAdmin, useMember } from "@/lib/useMember";

// The back office. It has its own frame, apart from the public site, and it
// locks itself: the password is asked for on entry and again after a quiet
// spell. The lock guards an unattended screen. The real protection is in the
// database, which checks the role on every admin action.

const IDLE_MINUTES = 15;
const KEY = "nu-console-active";

const sections = [
  { href: "/admin", label: "Overview", hint: "How the community is doing" },
  { href: "/admin/members", label: "Members", hint: "Roles, suspensions, removals" },
  { href: "/admin/tools", label: "Tools", hint: "Announcements and pinned posts" },
  { href: "/admin/feedback", label: "Feedback", hint: "What testers are telling you" },
  { href: "/admin/log", label: "Audit log", hint: "Every admin action", ownerOnly: true },
];

const stillActive = () => {
  try {
    const last = Number(sessionStorage.getItem(KEY));
    return last > 0 && new Date().getTime() - last < IDLE_MINUTES * 60000;
  } catch {
    return false;
  }
};
const touch = () => {
  try {
    sessionStorage.setItem(KEY, String(new Date().getTime()));
  } catch {}
};

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { member, ready } = useMember();
  const [unlocked, setUnlocked] = useState(false);
  const allowed = isAdmin(member?.role);

  // Pick up an unlock from earlier in this browser tab, keep it alive while
  // the admin is working, and lock once they have been away.
  useEffect(() => {
    const start = setTimeout(() => setUnlocked(stillActive()), 0);
    const onActivity = () => {
      if (stillActive()) touch();
    };
    const watch = setInterval(() => {
      if (!stillActive()) setUnlocked(false);
    }, 20000);
    window.addEventListener("pointerdown", onActivity);
    window.addEventListener("keydown", onActivity);
    return () => {
      clearTimeout(start);
      clearInterval(watch);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, []);

  const lock = () => {
    try {
      sessionStorage.removeItem(KEY);
    } catch {}
    setUnlocked(false);
  };

  if (!ready) return <Frame>Checking who you are...</Frame>;

  if (!member || !allowed)
    return (
      <Frame>
        <h1 className="display text-3xl text-ink">Admins only</h1>
        <p className="mt-3">
          {member ? "Your account does not have access to the command center." : "Log in with an admin account first."}
        </p>
        <Link href={member ? "/" : "/account"} className="btn-soft mt-6">
          {member ? "Back to the site" : "Log in"}
        </Link>
      </Frame>
    );

  if (!unlocked)
    return (
      <Frame>
        <Unlock
          name={member.name}
          onUnlocked={() => {
            touch();
            setUnlocked(true);
          }}
        />
      </Frame>
    );

  const current = sections.find((s) => s.href === pathname) ?? sections[0];
  const visible = sections.filter((s) => !s.ownerOnly || member.role === "owner");

  return (
    <div className="console min-h-screen lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="border-b border-card-edge bg-[#100e1f] lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
        <div className="px-5 pt-5 lg:px-6 lg:pt-7">
          <p className="display text-lg">Nerddom United</p>
          <p className="text-sm font-semibold text-butter">Command center</p>
        </div>
        <nav aria-label="Command center" className="mt-4 lg:mt-8">
          <ul className="flex gap-1 overflow-x-auto px-3 pb-3 lg:block lg:space-y-1 lg:px-3 lg:pb-0">
            {visible.map((s) => {
              const active = s.href === current.href;
              return (
                <li key={s.href} className="shrink-0">
                  <Link
                    href={s.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-lg border-l-2 px-4 py-2.5 font-semibold transition-colors ${
                      active
                        ? "border-butter bg-card text-ink"
                        : "border-transparent text-dim hover:bg-card hover:text-ink"
                    }`}
                  >
                    {s.label}
                    <span className="hidden text-sm font-normal text-dim lg:block">{s.hint}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hidden px-6 pb-7 lg:mt-auto lg:block">
          <p className="text-sm text-dim">Signed in as</p>
          <p className="font-semibold">{member.name}</p>
          <p className="text-sm capitalize text-butter">{member.role}</p>
          <div className="mt-4 grid gap-1 text-sm">
            <Link href="/staff" className="text-link">
              Staff desk
            </Link>
            <Link href="/" className="text-link">
              Back to the site
            </Link>
            <button type="button" className="text-link justify-self-start" onClick={lock}>
              Lock now
            </button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 max-w-[82rem] px-5 pb-16 pt-8 sm:px-8 lg:px-12 lg:pt-10">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-card-edge pb-6">
          <div>
            <h1 className="display text-3xl sm:text-4xl">{current.label}</h1>
            <p className="mt-1 text-dim">{current.hint}</p>
          </div>
          <div className="flex gap-4 text-sm lg:hidden">
            <Link href="/" className="text-link">
              Back to the site
            </Link>
            <button type="button" className="text-link" onClick={lock}>
              Lock
            </button>
          </div>
        </div>
        <div className="pt-8">{children}</div>
      </main>
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="console flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-md rounded-xl border border-card-edge bg-[#151329] p-8 text-dim">{children}</div>
    </div>
  );
}

function Unlock({ name, onUnlocked }: { name: string; onUnlocked: () => void }) {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { data } = await supabase.auth.getSession();
    const email = data.session?.user.email;
    if (!email) {
      setError("This account has no password sign in. Log out and back in, then try again.");
      setBusy(false);
      return;
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    setPassword("");
    if (error) setError("That password is not right.");
    else onUnlocked();
  };

  return (
    <form onSubmit={submit}>
      <p className="text-sm font-semibold text-butter">Command center</p>
      <h1 className="display mt-1 text-3xl text-ink">Locked</h1>
      <p className="mt-3">
        Confirm it is you, {name}. The console locks again after {IDLE_MINUTES} minutes without activity.
      </p>
      <label className="mt-6 block font-semibold text-ink">
        Your password
        <input
          className="mt-2 w-full rounded-lg border border-card-edge bg-room px-4 py-3 text-ink"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoFocus
          autoComplete="current-password"
        />
      </label>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" className="btn-main" disabled={busy}>
          {busy ? "Checking..." : "Unlock"}
        </button>
        <Link href="/" className="text-link">
          Back to the site
        </Link>
      </div>
      <p className="mt-4 min-h-6 text-peach" role="alert">
        {error}
      </p>
    </form>
  );
}
