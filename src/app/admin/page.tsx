import type { Metadata } from "next";
import { AdminCenter } from "@/components/AdminCenter";
import { PageIntro } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Command center | Nerddom United", robots: { index: false } };

export default function AdminPage() {
  return (
    <main>
      <PageIntro title="Command center">
        How the community is doing, who is in it, and the controls to steer it.
      </PageIntro>
      <div className="mx-auto max-w-6xl px-5 pb-16 sm:px-8">
        <AdminCenter />
      </div>
    </main>
  );
}
