import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PostView } from "@/components/Feed";

// Members only: the gate in the root layout holds this page back for visitors.
export const instant = false;

type Props = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Post | Nerddom United" };

async function PostPageContent({ params }: Props) {
  return <PostView id={(await params).id} />;
}

export default function FeedPostPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-3xl px-5 pt-10 sm:px-8">
      <Link href="/community" className="text-link">
        Back to the feed
      </Link>
      <Suspense fallback={<div className="min-h-screen" />}>
        <PostPageContent params={params} />
      </Suspense>
    </main>
  );
}
