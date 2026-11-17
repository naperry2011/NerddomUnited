import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/AdminShell";

export const metadata: Metadata = { title: "Command center | Nerddom United", robots: { index: false, follow: false } };

// The console stays hidden until an admin unlocks it, so its pages are
// deliberately left out of Next.js instant navigation checks.
export const instant = false;

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="console min-h-screen" />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
