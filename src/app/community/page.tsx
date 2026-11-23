import type { Metadata } from "next";
import { Feed } from "@/components/Feed";
import { PageIntro } from "@/components/SiteChrome";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

export const metadata: Metadata = { title: "Community | Nerddom United" };

export default function CommunityPage() {
  return (
    <main>
      <PageIntro title="Community">
        The feed. Clips from game night, what you are watching, tables looking for players, and whatever else is on
        your mind.
      </PageIntro>
      <div className="mx-auto max-w-3xl px-5 pb-10 sm:px-8">
        <Feed composer />
      </div>
    </main>
  );
}
