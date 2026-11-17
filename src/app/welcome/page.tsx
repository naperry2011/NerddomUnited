import type { Metadata } from "next";
import { Welcome } from "@/components/Welcome";

export const metadata: Metadata = { title: "Welcome | Nerddom United", robots: { index: false } };

export default function WelcomePage() {
  return (
    <main className="px-5 pb-16 pt-10 sm:px-8">
      <Welcome />
    </main>
  );
}
