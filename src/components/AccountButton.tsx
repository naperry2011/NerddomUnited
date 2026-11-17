"use client";

import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";

export function AccountButton({ className }: { className?: string }) {
  const { member } = useMember();

  return (
    <div className={`flex items-center gap-1 ${className ?? ""}`}>
      {member && (
        <button
          type="button"
          className="rounded-lg px-3 py-2 font-semibold text-dim transition-colors hover:bg-card hover:text-ink"
          onClick={() => supabase.auth.signOut()}
        >
          Log out
        </button>
      )}
      <Link
        href="/account"
        className="max-w-[8rem] truncate rounded-lg bg-lavender px-5 py-2 font-semibold text-night transition-colors hover:bg-ink sm:max-w-[11rem]"
      >
        {member ? member.name : "Join"}
      </Link>
    </div>
  );
}
