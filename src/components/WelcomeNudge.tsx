"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMember } from "@/lib/useMember";

// A signed-in member who has not finished (or skipped) the welcome is taken to
// it from wherever they land. Skipping marks them done, so this happens once.
// The address is read in the browser, after load, never while the page is
// being built on the server.
export function WelcomeNudge() {
  const router = useRouter();
  const { member, ready } = useMember();
  const pending = ready && !!member && !member.onboarded;

  useEffect(() => {
    if (!pending) return;
    const path = window.location.pathname;
    if (path === "/welcome" || path.startsWith("/admin") || path.startsWith("/account/reset")) return;
    if (path === "/privacy" || path === "/account/delete") return;
    router.replace("/welcome");
  }, [pending, router]);

  return null;
}
