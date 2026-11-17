"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

// The admin's banner. A visitor can close it; it stays closed in that browser
// until a new announcement is posted.
export function AnnouncementBar({ id, body, link }: { id: number; body: string; link: string | null }) {
  const key = `nu-announcement-${id}`;
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (localStorage.getItem(key)) setClosed(true);
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, [key]);

  if (closed) return null;

  const close = () => {
    setClosed(true);
    try {
      localStorage.setItem(key, "1");
    } catch {}
  };

  return (
    <div className="flex items-center justify-center gap-4 bg-lavender px-5 py-2 text-night">
      <p className="font-semibold">
        {link ? (
          <Link href={link} className="underline underline-offset-4">
            {body}
          </Link>
        ) : (
          body
        )}
      </p>
      <button type="button" className="rounded px-2 text-sm font-semibold hover:bg-night/10" onClick={close}>
        Close
      </button>
    </div>
  );
}
