import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Privacy | Nerddom United",
  description: "What Nerddom United collects, why, who helps us run it, and how to have your data removed.",
};

// Open to everyone, signed in or not: app stores and new members need to read it before joining.
const CONTACT = "privacy@nerddomunited.com";
const UPDATED = "November 23, 2026";

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="display text-3xl">{title}</h2>
      <div className="prose mt-4">{children}</div>
    </section>
  );
}

function Items({ children }: { children: React.ReactNode }) {
  return <ul className="mt-4 grid max-w-[68ch] list-disc gap-2 pl-6 text-lg leading-relaxed">{children}</ul>;
}

export default function PrivacyPage() {
  return (
    <main>
      <PageIntro title="Privacy">
        What we collect, why, and how to have it removed. This covers the Nerddom United website and the Nerddom
        United app. Last updated {UPDATED}.
      </PageIntro>

      <div className="mx-auto max-w-3xl px-5 pb-20 sm:px-8">
        <div className="card p-6 sm:p-8">
          <p className="display text-2xl">The short version</p>
          <Items>
            <li>We collect what you give us to run your account and show your posts to other members.</li>
            <li>No ads. No tracking across other sites or apps. We do not sell or rent your data to anyone.</li>
            <li>Only signed-in members can see profiles and posts.</li>
            <li>You can delete your account and everything in it yourself, at any time.</li>
            <li>Nerddom United is for adults. You must be 18 or older to join.</li>
          </Items>
        </div>

        <Part title="Who we are">
          <p>
            Nerddom United is a community for people who game, watch anime and play tabletop games. It is run by its
            founder, Perry, with help from volunteer staff. When this page says &quot;we&quot;, it means the people
            who run Nerddom United.
          </p>
        </Part>

        <Part title="What we collect">
          <p>Things you give us when you create an account:</p>
          <Items>
            <li>Your email address and a password. The password is stored scrambled, and we cannot read it.</li>
            <li>The display name you choose.</li>
          </Items>
          <p className="mt-6">Things you choose to add:</p>
          <Items>
            <li>A profile photo, a line about yourself, your favorites, and the worlds you are into.</li>
            <li>Posts, photos you attach to posts, replies and comments.</li>
            <li>Scores you give to titles, seats you save at events, poll votes, and GG reactions.</li>
            <li>Reports you send to staff, the members you block, and feedback notes you send us.</li>
          </Items>
          <p className="mt-6">Things recorded as you use it:</p>
          <Items>
            <li>When you joined, how far you got through the welcome, and when you agreed to the house rules.</li>
            <li>With a feedback note: which page or screen you were on, and the app version.</li>
            <li>
              Actions taken by staff and admins, such as removing a post or suspending an account, are kept in a log
              that only the owner can read.
            </li>
          </Items>
          <p className="mt-6">
            The app asks for your camera or photo library only at the moment you choose to add a photo, and uses only
            the photo you pick. We do not collect your location, your contacts, or an advertising ID.
          </p>
        </Part>

        <Part title="What we use it for">
          <Items>
            <li>To sign you in and keep your account secure.</li>
            <li>To show your profile, posts, scores and reactions to other signed-in members.</li>
            <li>To send the emails you ask for: confirming your address and resetting your password.</li>
            <li>To keep the community safe: reviewing reports and acting on rule breaking.</li>
            <li>To see, in totals, how the community is doing, such as how many members posted this week.</li>
          </Items>
          <p className="mt-6">We do not use your data for advertising, and we do not build a profile of you to sell.</p>
        </Part>

        <Part title="Who can see what">
          <Items>
            <li>
              <span className="font-semibold">Other signed-in members</span> see your display name, profile, posts,
              replies, comments, scores, saved seats and reactions.
            </li>
            <li>
              <span className="font-semibold">People who are not signed in</span> see none of that. They can see
              community totals with no names attached, such as a title&apos;s average score.
            </li>
            <li>
              <span className="font-semibold">Staff and admins</span> also see reports and feedback notes. They do
              not see your email address or password in the site or the app.
            </li>
            <li>
              <span className="font-semibold">Nobody else</span> sees your email address. It is never shown on a
              profile.
            </li>
          </Items>
          <p className="mt-6">
            A photo you upload is stored at a web address that is long and hard to guess, but anyone who is given that
            exact address can open it. Do not post a photo you would not want passed along.
          </p>
        </Part>

        <Part title="Companies that help us run it">
          <p>We share data with these services only so they can do their part. None of them may use it for their own purposes.</p>
          <Items>
            <li>
              <span className="font-semibold">Supabase</span> stores accounts, profiles, posts and photos, and handles
              sign-in.
            </li>
            <li>
              <span className="font-semibold">Vercel</span> hosts the website. Like any web host, it keeps short-lived
              technical logs that include IP addresses.
            </li>
            <li>
              <span className="font-semibold">Resend</span> delivers our emails, so it handles your email address when
              we send you one.
            </li>
            <li>
              <span className="font-semibold">AniList and IGDB</span> provide cover artwork. In the app, cover images
              load from their servers, so they receive the kind of basic connection details any website does, such as
              your IP address. They are not told who you are.
            </li>
            <li>
              <span className="font-semibold">Google Play</span> distributes the app and has its own privacy policy
              for what it collects when you install it.
            </li>
          </Items>
          <p className="mt-6">
            We may also disclose information if the law requires it, or to protect someone from serious harm.
          </p>
        </Part>

        <Part title="What is stored on your device">
          <p>
            To keep you signed in, the website saves a sign-in token in your browser&apos;s storage and the app saves
            one on your phone. We do not use advertising cookies or analytics trackers.
          </p>
        </Part>

        <Part title="How long we keep it">
          <p>
            We keep your account and what you posted for as long as your account exists. You can edit or delete your
            own posts, replies, comments, scores and saved seats yourself at any time. When an account is deleted, its
            profile and everything it posted are removed from our database. Backups kept by our hosting providers
            roll off on their own schedule after that.
          </p>
        </Part>

        <Part title="Deleting your account and your choices">
          <p>
            To delete your account and everything in it, open Your account on the website or in the app and choose
            Delete my account. It takes effect straight away. The steps, and what is removed, are on the{" "}
            <Link href="/account/delete" className="text-link">
              delete your account page
            </Link>
            .
          </p>
          <p>
            If you cannot log in, email{" "}
            <a href={`mailto:${CONTACT}`} className="text-link">
              {CONTACT}
            </a>{" "}
            from the address you signed up with. We will delete it within 30 days and tell you when it is done.
          </p>
          <p>
            You can also ask us for a copy of your data, or to correct something that is wrong. Depending on where you
            live, the law may give you further rights over your data. Write to the same address and we will help.
          </p>
        </Part>

        <Part title="Age">
          <p>
            Nerddom United is for adults. You must be 18 or older to create an account. If we learn that someone under
            18 has joined, we will remove the account.
          </p>
        </Part>

        <Part title="Keeping it safe">
          <p>
            Connections to the website and from the app are encrypted. Access to data is limited by rules in the
            database itself, so a member can only change what is theirs. No system is perfectly secure, and if
            something goes wrong that affects your data, we will tell you.
          </p>
        </Part>

        <Part title="Changes to this page">
          <p>
            If we change how we handle your data, we will update this page and the date at the top. For a change that
            matters, we will also post an announcement in the community.
          </p>
        </Part>

        <Part title="Contact">
          <p>
            Questions about any of this:{" "}
            <a href={`mailto:${CONTACT}`} className="text-link">
              {CONTACT}
            </a>
            .
          </p>
        </Part>
      </div>
    </main>
  );
}
