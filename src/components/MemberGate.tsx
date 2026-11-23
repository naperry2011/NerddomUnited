"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useMember } from "@/lib/useMember";

// Wraps the members only pages (see app/(members)/layout.tsx). It decides by
// who is signed in and never by the page address: on the live server a page
// can report a different address for itself while it is being rebuilt.
export function MemberGate({ children }: { children: ReactNode }) {
  const { member, ready } = useMember();

  if (!ready) return <div className="min-h-[60vh]" />;
  if (member) return <>{children}</>;

  return (
    <main className="mx-auto max-w-xl px-5 py-20 sm:px-8">
      <div className="card p-8 text-center sm:p-10">
        <p className="chip">Members only</p>
        <h1 className="display mt-2 text-4xl sm:text-5xl">The rest is inside.</h1>
        <p className="mt-4 text-lg leading-relaxed text-dim">
          Log in to see this page. New here? Making an account takes a minute.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <Link href="/account" className="btn-main">
            Join the crew
          </Link>
          <Link href="/account#login" className="btn-soft">
            Log in
          </Link>
        </div>
      </div>
    </main>
  );
}
