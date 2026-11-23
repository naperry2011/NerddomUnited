"use client";

import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type Member = {
  id: string;
  name: string;
  role: "member" | "staff" | "admin" | "owner";
  joined: string | null;
  onboarded: boolean;
};

// Admin powers belong to admins and to the owner.
export const isAdmin = (role?: string | null) => role === "admin" || role === "owner";

export function useMember() {
  const [member, setMember] = useState<Member | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;

    const load = async (user: User | null) => {
      if (!user) {
        if (!live) return;
        setMember(null);
        setReady(true);
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name, role, created_at, onboarded_at")
        .eq("id", user.id)
        .maybeSingle();
      if (!live) return;
      // If the lookup fails, nobody gets pushed into the welcome flow by mistake.
      setMember({
        id: user.id,
        name: data?.display_name ?? user.user_metadata?.display_name ?? "Member",
        role: data?.role ?? "member",
        joined: data?.created_at ?? null,
        onboarded: error ? true : !!data?.onboarded_at,
      });
      setReady(true);
    };

    // Supabase calls must not run inside this callback, so the lookup is deferred.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => load(session?.user ?? null), 0);
    });

    // Saving a profile announces itself, so the name shown elsewhere catches up.
    const refresh = () => {
      supabase.auth.getSession().then(({ data }) => load(data.session?.user ?? null));
    };
    window.addEventListener("nu-profile-changed", refresh);

    return () => {
      live = false;
      data.subscription.unsubscribe();
      window.removeEventListener("nu-profile-changed", refresh);
    };
  }, []);

  return { member, ready };
}
