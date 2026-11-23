import type { Metadata } from "next";
import { PageIntro } from "@/components/SiteChrome";
import { StaffDesk } from "@/components/StaffDesk";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

export const metadata: Metadata = { title: "Staff desk | Nerddom United", robots: { index: false } };

export default function StaffPage() {
  return (
    <main>
      <PageIntro title="Staff desk">Write posts and reviews, set up events and run the poll.</PageIntro>
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <StaffDesk />
      </div>
    </main>
  );
}
