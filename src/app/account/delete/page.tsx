import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Delete your account | Nerddom United",
  description: "How to delete your Nerddom United account and what is removed when you do.",
};

// Open to everyone. App stores ask for a public page that explains how to
// delete an account without needing the app.
export default function DeleteAccountPage() {
  return (
    <main>
      <PageIntro title="Delete your account">
        You can remove your Nerddom United account, and everything in it, at any time. It works the same whether you
        joined on the website or in the app.
      </PageIntro>

      <div className="mx-auto max-w-3xl px-5 pb-20 sm:px-8">
        <section className="card p-6 sm:p-8">
          <h2 className="display text-2xl">Do it yourself</h2>
          <ol className="mt-4 grid max-w-[68ch] list-decimal gap-2 pl-6 text-lg leading-relaxed">
            <li>
              <Link href="/account#login" className="text-link">
                Log in
              </Link>{" "}
              on this website, or open the app.
            </li>
            <li>
              Open{" "}
              <Link href="/account" className="text-link">
                Your account
              </Link>
              .
            </li>
            <li>
              Choose <span className="font-semibold">Delete my account</span> and confirm.
            </li>
          </ol>
          <p className="mt-4 text-dim">It takes effect straight away.</p>
        </section>

        <section className="mt-10">
          <h2 className="display text-3xl">Cannot log in?</h2>
          <div className="prose mt-4">
            <p>
              Email{" "}
              <a href="mailto:privacy@nerddomunited.com" className="text-link">
                privacy@nerddomunited.com
              </a>{" "}
              from the address you signed up with and ask us to delete your account. We will do it within 30 days and
              tell you when it is done.
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="display text-3xl">What is removed</h2>
          <ul className="mt-4 grid max-w-[68ch] list-disc gap-2 pl-6 text-lg leading-relaxed">
            <li>Your login: email address and password.</li>
            <li>Your profile: display name, photo, the line about you, favorites.</li>
            <li>Everything you posted: posts, photos, replies and comments.</li>
            <li>Your scores, saved seats, poll votes and GG reactions.</li>
            <li>Your blocks, reports and feedback notes.</li>
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="display text-3xl">What is kept</h2>
          <div className="prose mt-4">
            <p>
              One line in a log only the owner can read, saying that an account with your display name was deleted and
              when. Backups held by our hosting providers roll off on their own schedule. Nothing else is kept.
            </p>
            <p>
              More about how we handle data is on the{" "}
              <Link href="/privacy" className="text-link">
                privacy page
              </Link>
              .
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
