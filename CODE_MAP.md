# Code Map: Nerddom United website

Generated: 2026-11-23 | commit a35f871 | by /code-map

Next.js 16 App Router site. All paths are under `src/` unless they start with `supabase/` or `public/`.
The phone app is a separate repo (`NerddomUnitedApp`, at `C:\dev\nerddom-united-app`) sharing the same Supabase project.
Visitors see the landing page, the account pages, the privacy page and the account deletion steps. Everything else is for signed-in members.

## Site shell and look

Category: UI
Primary Files:
* app/layout.tsx (fonts, metadata and share preview, root providers, public chrome wrappers)
* app/globals.css (the whole look: tokens, panels, buttons, seal animation, console overrides)
* components/SiteChrome.tsx (SiteHeader, SiteFooter with the dedication, PageIntro)

Supporting Files:
* components/BottomNav.tsx (phone navigation, members only)
* components/AccountButton.tsx (header Log in, Join, account, Admin and Staff links)
* components/AnnouncementBar.tsx
* components/Dialogs.tsx (in-page confirm and prompt, `useAsk`)
* app/manifest.ts, app/robots.ts, app/not-found.tsx, public/grain.svg
* app/privacy/page.tsx (public privacy page)
* next.config.ts (image hosts, security headers)

## Members only gate

Category: UI
Primary Files:
* app/(members)/layout.tsx (wraps every page in the folder)
* components/MemberGate.tsx (shows the page to members, a log in card to visitors)

Supporting Files:
* components/HomeAudience.tsx (`MemberOnly`, `VisitorOnly` for pieces of a shared page)
* supabase/migrations/20261122000000_members_only.sql (the database side of the same rule)

## The seal and characters

Category: UI
Primary Files:
* components/Seal.tsx (animated SVG)
* components/seal-paths.ts (generated shapes, never hand-edited)
* components/SealStage.tsx (holds the animation until on screen)
* components/Character.tsx, public/characters/*.webp (captain, cat, wolf, panda)

Supporting Files:
* app/globals.css (`.seal-*` keyframes)
* public/brand/nu-seal.svg, public/brand/nu-seal.jpg (also the share preview image)

## Home (landing page and member home)

Category: Page
Primary Files:
* app/page.tsx (hero for everyone, landing sections for visitors, the rest for members)
* components/HomeAudience.tsx (HeroActions, VisitorOnly, MemberOnly, MemberWelcome)
* components/CrewPulse.tsx (next event, member counts, new faces, read in the browser)

Supporting Files:
* components/Poll.tsx, components/RateIt.tsx, components/Feed.tsx, components/cards.tsx

## Staff content loading

Category: Service
Primary Files:
* lib/content.ts (cached loaders: posts, titles, events, campaigns, poll, announcement)
* lib/data.ts (shared types, channel labels)

External Integrations:
* Supabase Postgres, read on the server with the publishable key (staff content and two totals views only)

## Cover art and outside headlines

Category: Service
Primary Files:
* lib/art.ts (merges both sources)
* lib/igdb.ts (game art, Twitch client credentials)
* lib/anilist.ts (anime art, GraphQL)
* lib/feeds.ts (RSS headlines)
* app/api/art/route.ts (public JSON of art links, used by the phone app)

* components/Cover.tsx

External Integrations:
* IGDB via Twitch, AniList, RSS from Anime News Network, Polygon, Wargamer

## News

Category: Page
Primary Files:
* app/(members)/news/page.tsx
* app/(members)/news/[slug]/page.tsx

Supporting Files:
* components/cards.tsx (PostCard), components/Comments.tsx, components/ChannelFilter.tsx

## Ratings

Category: Page
Primary Files:
* app/(members)/ratings/page.tsx
* app/(members)/ratings/[slug]/page.tsx
* components/RateIt.tsx

Supporting Files:
* components/cards.tsx (TitleCard, Scores), components/Comments.tsx

## Events and campaigns

Category: Page
Primary Files:
* app/(members)/events/page.tsx
* app/(members)/campaigns/[slug]/page.tsx
* components/RsvpButton.tsx

Supporting Files:
* components/cards.tsx (EventCard)

## Feed (community)

Category: UI
Primary Files:
* components/Feed.tsx (Feed, FeedPost, Composer, PostView)
* components/Comments.tsx (comments on posts and titles, replies in the feed)
* components/social.tsx (Avatar, GgButton, ReportButton, useBlocks)
* app/(members)/community/page.tsx, app/(members)/community/[id]/page.tsx

* lib/media.ts (image shrink, upload, public URLs), lib/ago.ts

External Integrations:
* Supabase Postgres and Storage, from the browser

## Accounts, profiles and onboarding

Category: UI
Primary Files:
* lib/supabase.ts (browser client, recovery and expired link flags)
* lib/useMember.ts (signed-in member, role, `isAdmin`)
* lib/authErrors.ts (auth error codes to plain sentences)
* components/AccountPanel.tsx, app/account/page.tsx (join, log in, forgot password, profile)
* components/CheckEmail.tsx (after sign-up: resend, change email, "I have confirmed")
* components/ResetPassword.tsx, app/account/reset/page.tsx
* components/BlockedList.tsx, components/DeleteAccount.tsx (sections of the account page)
* app/account/delete/page.tsx (public steps for deleting an account)
* components/MemberProfile.tsx, app/(members)/members/[id]/page.tsx
* components/Welcome.tsx, app/(members)/welcome/page.tsx (hello, house rules, first actions, first post)
* components/WelcomeNudge.tsx (sends unfinished members to the welcome, mounted in the root layout)
* lib/rules.ts, components/HouseRules.tsx, app/(members)/rules/page.tsx (the house rules)

* lib/founding.ts (founding member window)
* supabase/emails/confirm-signup.html, supabase/emails/reset-password.html

External Integrations:
* Supabase Auth (email and password), email sent through Resend SMTP (configured in Supabase)

## Feedback

Category: UI
Primary Files:
* components/FeedbackButton.tsx (footer link, members send a note)
* components/FeedbackInbox.tsx, app/admin/feedback/page.tsx (admins read, resolve, delete)

External Integrations:
* Supabase table `feedback` (also written by the phone app)

## Staff desk

Category: UI
Primary Files:
* components/StaffDesk.tsx (posts, reviews, events, polls editors)
* components/ReportQueue.tsx
* app/(members)/staff/page.tsx

## Command center (admin)

Category: UI
Primary Files:
* components/AdminShell.tsx (frame, role gate, password lock)
* components/AdminCenter.tsx (Insights, Members, Tools, AuditLog)
* app/admin/layout.tsx, app/admin/page.tsx, members/, tools/, feedback/, log/

External Integrations:
* Supabase RPC: `admin_stats`, `admin_members`, `admin_set_role`, `admin_remove_member`; members call `delete_my_account`

## Database

Category: Infra
Primary Files:
* supabase/migrations/20261116000000_initial.sql (core tables, RLS, helper views)
* supabase/migrations/20261117000000_social.sql (feed photos, reactions, profiles, blocks, storage)
* supabase/migrations/20261118000000_onboarding.sql (worlds, onboarding marker)
* supabase/migrations/20261119000000_admin.sql (admin functions, suspensions, announcements, pins)
* supabase/migrations/20261120000000_owner_and_audit.sql (owner role, audit log, admin gate)
* supabase/migrations/20261121000000_edits_and_feedback.sql (editing own posts, feedback table)
* supabase/migrations/20261122000000_members_only.sql (member data readable by members only)
* supabase/migrations/20261123000000_house_rules.sql (when a member agreed to the rules)
* supabase/migrations/20261124000000_staff_cannot_be_blocked.sql (block rule, cleanup on promotion)
* supabase/migrations/20261125000000_delete_my_account.sql (self-serve account deletion)
* supabase/seed.sql
* Applied by hand in the Supabase SQL Editor, in the order above. Shared with the phone app.
