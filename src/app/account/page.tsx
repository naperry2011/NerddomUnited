import type { Metadata } from "next";
import { AccountPanel } from "@/components/AccountPanel";
import { PageIntro } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Your account | Nerddom United" };

export default function AccountPage() {
  return (
    <main>
      <PageIntro title="Your account">
        One account for the website and the app. Rate, vote, comment and save your seat at events.
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <AccountPanel />
      </div>
    </main>
  );
}
