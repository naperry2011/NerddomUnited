"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useMember } from "@/lib/useMember";
import { useAsk } from "./Dialogs";

// Lets a member tell the admins what is broken or what they wish existed.
// The note goes to the Feedback section of the command center.
function Button({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const { member } = useMember();
  const ask = useAsk();
  const [state, setState] = useState<"" | "sent" | "failed">("");

  const open = async () => {
    if (!member) {
      const go = await ask({
        title: "Log in to send feedback",
        body: "We ask you to log in so we can follow up with you if we have a question.",
        confirm: "Log in",
      });
      if (go) router.push("/account");
      return;
    }
    // If the send fails the box opens again with what was typed, so nothing is lost.
    let typed = { kind: "bug", body: "" };
    let failedOnce = false;
    for (;;) {
      const answer = await ask({
        title: "Tell us what you think",
        body: failedOnce
          ? "That did not send. Your note is still here. Check your connection and try again."
          : "Found something broken, confusing or missing? Say it plainly. The admins read every note.",
        confirm: "Send",
        fields: [
          {
            name: "kind",
            label: "What kind of note is this?",
            value: typed.kind,
            options: [
              { value: "bug", label: "Something is broken" },
              { value: "idea", label: "An idea or a wish" },
              { value: "other", label: "Something else" },
            ],
          },
          {
            name: "body",
            label: "What happened, or what would you like?",
            value: typed.body,
            multiline: true,
            required: true,
            maxLength: 2000,
            placeholder: "I tapped Post and nothing happened...",
          },
        ],
      });
      const body = answer?.body.trim();
      if (!answer || !body) return;
      const { error } = await supabase.from("feedback").insert({
        user_id: member.id,
        source: "web",
        kind: answer.kind,
        body,
        context: pathname.slice(0, 200),
      });
      if (!error) {
        setState("sent");
        return;
      }
      setState("failed");
      typed = { kind: answer.kind, body: answer.body };
      failedOnce = true;
    }
  };

  return (
    <span className={className}>
      <button type="button" className="text-link" onClick={open}>
        Send feedback
      </button>
      <span className="ml-3 text-sm" aria-live="polite">
        {state === "sent" && <span className="text-mint">Sent. Thank you.</span>}
        {state === "failed" && <span className="text-peach">That did not send. Try again.</span>}
      </span>
    </span>
  );
}

export function FeedbackButton({ className }: { className?: string }) {
  return (
    <Suspense fallback={null}>
      <Button className={className} />
    </Suspense>
  );
}
