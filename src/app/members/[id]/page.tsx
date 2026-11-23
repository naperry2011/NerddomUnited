import type { Metadata } from "next";
import { Suspense } from "react";
import { MemberProfile } from "@/components/MemberProfile";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Member | Nerddom United" };

async function MemberPageContent({ params }: Props) {
  return <MemberProfile id={(await params).id} />;
}

export default function MemberPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-6xl px-5 pb-16 pt-12 sm:px-8">
      <Suspense fallback={<div className="min-h-screen" />}>
        <MemberPageContent params={params} />
      </Suspense>
    </main>
  );
}
