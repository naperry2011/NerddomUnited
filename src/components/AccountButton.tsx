"use client";

import Link from "next/link";
import { useMember } from "@/lib/useMember";

export function AccountButton({ className }: { className?: string }) {
  const { member } = useMember();

  return (
    <Link
      href="/account"
      className={`max-w-[11rem] truncate rounded-lg bg-lavender px-5 py-2 font-semibold text-night transition-colors hover:bg-ink ${className ?? ""}`}
    >
      {member ? member.name : "Join"}
    </Link>
  );
}
