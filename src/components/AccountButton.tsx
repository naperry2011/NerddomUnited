"use client";

import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { isAdmin, useMember } from "@/lib/useMember";

// The account page listens for this, because a link to the page you are already
// on does not reload it.
const show = (mode: "join" | "login") => () =>
  window.dispatchEvent(new CustomEvent("nu-account-mode", { detail: mode }));

export function AccountButton({ className }: { className?: string }) {
  const { member } = useMember();

  return (
    <div className={`flex items-center gap-1 ${className ?? ""}`}>
      {member && member.role !== "member" && (
        <Link
          href={isAdmin(member.role) ? "/admin" : "/staff"}
          className="hidden rounded-lg px-3 py-2 font-semibold text-butter transition-colors hover:bg-card sm:block"
        >
          {isAdmin(member.role) ? "Admin" : "Staff"}
        </Link>
      )}
      {member && (
        <button
          type="button"
          className="hidden rounded-lg px-3 py-2 font-semibold text-dim transition-colors hover:bg-card hover:text-ink sm:block"
          onClick={() => supabase.auth.signOut()}
        >
          Log out
        </button>
      )}
      {!member && (
        <Link
          href="/account#login"
          onClick={show("login")}
          className="rounded-lg px-3 py-2 font-semibold text-dim transition-colors hover:bg-card hover:text-ink"
        >
          Log in
        </Link>
      )}
      <Link
        href="/account"
        onClick={member ? undefined : show("join")}
        className="max-w-[11rem] truncate rounded-lg bg-lavender px-5 py-2 font-semibold text-night transition-colors hover:bg-ink"
      >
        {member ? member.name : "Join"}
      </Link>
    </div>
  );
}
