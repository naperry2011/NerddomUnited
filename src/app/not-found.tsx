import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found | Nerddom United" };

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 pb-10 pt-20 sm:px-8">
      <h1 className="display text-5xl sm:text-7xl">This page did not respawn.</h1>
      <p className="mt-6 max-w-xl text-xl leading-relaxed text-dim">
        The link is broken or the page was moved. Head back and pick up where you left off.
      </p>
      <div className="mt-9 flex flex-wrap gap-4">
        <Link href="/" className="btn-main">
          Go to the home page
        </Link>
        <Link href="/ratings" className="btn-soft">
          See the ratings
        </Link>
      </div>
    </main>
  );
}
