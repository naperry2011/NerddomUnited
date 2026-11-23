"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useMember } from "@/lib/useMember";

// Phone navigation for members: a bar at the bottom, within reach of a thumb.
// The app uses the same five destinations.
const items = [
  { href: "/", label: "Home", icon: "M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" },
  {
    href: "/community",
    label: "Feed",
    icon: "M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-7l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  },
  {
    href: "/ratings",
    label: "Ratings",
    icon: "m12 4 2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.600-.8z",
  },
  { href: "/events", label: "Events", icon: "M5 6.5h14a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7.500a1 1 0 0 1 1-1zM4 11h16M8.500 4v4M15.500 4v4" },
  { href: "/news", label: "News", icon: "M5 5h11v14a1 1 0 0 0 1 1H6a1 1 0 0 1-1-1zM16 9h3v10a1 1 0 0 1-2 0M8 9h5M8 12.500h5M8 16h3" },
];

function Bar({ pathname }: { pathname: string | null }) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-card-edge bg-night/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      <ul className="mx-auto flex max-w-md">
        {items.map((item) => {
          const active = pathname !== null && (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href));
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                  active ? "text-lavender" : "text-dim"
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-6 w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.800"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={item.icon} />
                </svg>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Tracked() {
  const pathname = usePathname();
  const { member } = useMember();
  return member ? <Bar pathname={pathname} /> : null;
}

export function BottomNav() {
  return (
    <Suspense fallback={null}>
      <Tracked />
    </Suspense>
  );
}
