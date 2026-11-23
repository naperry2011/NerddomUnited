import type { Metadata } from "next";
import { ResetPassword } from "@/components/ResetPassword";
import { PageIntro } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "New password | Nerddom United", robots: { index: false } };

export default function ResetPasswordPage() {
  return (
    <main>
      <PageIntro title="New password">Choose a new password, and you are back in.</PageIntro>
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <ResetPassword />
      </div>
    </main>
  );
}
