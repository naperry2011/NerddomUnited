"use client";

import type { User } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type Member = { id: string; name: string; role: "member" | "staff" | "admin" };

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
      const { data } = await supabase.from("profiles").select("display_name, role").eq("id", user.id).maybeSingle();
      if (!live) return;
      setMember({ id: user.id, name: data?.display_name ?? "Member", role: data?.role ?? "member" });
      setReady(true);
    };

    // Supabase calls must not run inside this callback, so the lookup is deferred.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => load(session?.user ?? null), 0);
    });

    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return { member, ready };
}
