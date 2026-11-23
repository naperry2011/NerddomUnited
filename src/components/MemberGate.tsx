"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { useMember } from "@/lib/useMember";

// Everything except the landing page and the account pages is for members.
// The command center has its own stricter gate.
const open = new Set(["/", "/account", "/account/reset"]);

function Gate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { member, ready } = useMember();

  if (open.has(pathname) || pathname.startsWith("/admin")) return <>{children}</>;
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

export function MemberGate({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
