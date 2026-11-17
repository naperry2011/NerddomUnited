import type { Metadata } from "next";
import { AccountPanel } from "@/components/AccountPanel";
import { Character } from "@/components/Character";
import { PageIntro } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Your account | Nerddom United" };

export default function AccountPage() {
  return (
    <main>
      <PageIntro title="Your account">
        One account for the website and the app. Rate, vote, comment and save your seat at events.
      </PageIntro>
      <div className="mx-auto flex max-w-6xl flex-wrap items-end gap-x-16 gap-y-8 px-5 pb-16 sm:px-8">
        <div className="min-w-0 flex-1 basis-[22rem]">
          <AccountPanel />
        </div>
        <Character who="captain" className="mx-auto w-48 lg:w-72" />
      </div>
    </main>
  );
}
