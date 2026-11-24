"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useAsk } from "./Dialogs";

// Lets a member remove their own account and everything in it. The database
// does the deleting, and refuses the owner.
export function DeleteAccount({ memberId, name, role }: { memberId: string; name: string; role: string }) {
  const router = useRouter();
  const ask = useAsk();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const remove = async () => {
    const sure = await ask({
      title: "Delete your account?",
      body: "Your profile, posts, photos, replies, comments, scores and saved seats are removed for good. This cannot be undone, and nobody can get it back for you.",
      confirm: "Delete my account",
      danger: true,
      fields: [{ name: "name", label: `Type ${name} to confirm`, mustEqual: name, required: true }],
    });
    if (!sure) return;

    setBusy(true);
    setProblem("");

    // Uploaded photos are files, not database rows, so they are cleared first
    // while this session can still reach them.
    const { data: files } = await supabase.storage.from("media").list(memberId, { limit: 1000 });
    if (files?.length) await supabase.storage.from("media").remove(files.map((f) => `${memberId}/${f.name}`));

    const { error } = await supabase.rpc("delete_my_account");
    if (error) {
      setBusy(false);
      setProblem("That did not work. Try again in a moment, or write to privacy@nerddomunited.com.");
      return;
    }
    await supabase.auth.signOut({ scope: "local" });
    router.replace("/");
  };

  return (
    <section className="card mt-8 max-w-xl p-7 sm:p-9">
      <h2 className="display text-2xl">Delete my account</h2>
      {role === "owner" ? (
        <p className="mt-3 leading-relaxed text-dim">
          The owner account cannot be deleted here, because the community would be left with nobody able to run it.
        </p>
      ) : (
        <>
          <p className="mt-3 leading-relaxed text-dim">
            Removes your profile and everything you posted, for good. If you only want a break, you can simply sign
            out instead.
          </p>
          <button type="button" className="btn-soft mt-5 !border-peach !text-peach" onClick={remove} disabled={busy}>
            {busy ? "Deleting..." : "Delete my account"}
          </button>
          {problem && (
            <p className="mt-3 text-peach" role="alert">
              {problem}
            </p>
          )}
        </>
      )}
    </section>
  );
}
