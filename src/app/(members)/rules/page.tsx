import type { Metadata } from "next";
import { HouseRules } from "@/components/HouseRules";
import { PageIntro } from "@/components/SiteChrome";

// Members only: the layout of this folder holds the page back for visitors.
export const instant = false;

export const metadata: Metadata = { title: "House rules | Nerddom United" };

export default function RulesPage() {
  return (
    <main>
      <PageIntro title="House rules">Five of them. Everyone agreed to these on the way in, staff included.</PageIntro>
      <div className="mx-auto max-w-3xl px-5 pb-16 sm:px-8">
        <HouseRules />
      </div>
    </main>
  );
}
