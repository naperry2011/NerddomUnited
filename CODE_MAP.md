# Code Map: Nerddom United website

Generated: 2026-11-16 | commit 3198efa | by /code-map

Next.js 16 App Router site. All paths are under `src/` unless they start with `supabase/` or `public/`.
The phone app is a separate repo (`NerddomUnitedApp`, at `C:\dev\nerddom-united-app`) sharing the same Supabase project.

## Site shell and look

Category: UI

Primary Files:
* app/layout.tsx (fonts, root providers, public chrome wrappers)
* app/globals.css (the whole look: tokens, panels, buttons, seal animation, console overrides)
* components/SiteChrome.tsx (SiteHeader, SiteFooter with the dedication, PageIntro)

Supporting Files:
* components/BottomNav.tsx (phone navigation)
* components/AccountButton.tsx (header account, Admin and Staff links)
* components/AnnouncementBar.tsx
* components/Dialogs.tsx (in-page confirm and prompt, `useAsk`)
* app/manifest.ts, app/not-found.tsx, public/grain.svg

## The seal

Category: UI

Primary Files:
* components/Seal.tsx (animated SVG)
* components/seal-paths.ts (generated shapes, never hand-edited)
* components/SealStage.tsx (holds the animation until on screen)

Supporting Files:
* app/globals.css (`.seal-*` keyframes)
* public/brand/nu-seal.svg, public/brand/nu-seal.jpg

## Characters

Category: UI

Primary Files:
* components/Character.tsx
* public/characters/*.webp (captain, cat, wolf, panda)

## Home

Category: Page

Primary Files:
* app/page.tsx
* components/HomeAudience.tsx (HeroActions, VisitorOnly, MemberWelcome)

Supporting Files:
* components/Poll.tsx, components/RateIt.tsx, components/Feed.tsx, components/cards.tsx

## Staff content loading

Category: Service

Primary Files:
* lib/content.ts (cached loaders: posts, titles, events, campaigns, poll, pulse, new faces, announcement)
* lib/data.ts (shared types, channel labels)

External Integrations:
* Supabase Postgres, read on the server with the publishable key

## Cover art and outside headlines

Category: Service

Primary Files:
* lib/art.ts (merges both sources)
* lib/igdb.ts (game art, Twitch client credentials)
* lib/anilist.ts (anime art, GraphQL)
* lib/feeds.ts (RSS headlines)
* app/api/art/route.ts (public JSON of art links, used by the phone app)

Supporting Files:
* components/Cover.tsx
* next.config.ts (allowed image hosts)

External Integrations:
* IGDB via Twitch, AniList, RSS from Anime News Network, Polygon, Wargamer

## News

Category: Page

Primary Files:
* app/news/page.tsx
* app/news/[slug]/page.tsx

Supporting Files:
* components/cards.tsx (PostCard), components/Comments.tsx, components/ChannelFilter.tsx

## Ratings

Category: Page

Primary Files:
* app/ratings/page.tsx
* app/ratings/[slug]/page.tsx
* components/RateIt.tsx

Supporting Files:
* components/cards.tsx (TitleCard, Scores), components/Comments.tsx

## Events and campaigns

Category: Page

Primary Files:
* app/events/page.tsx
* app/campaigns/[slug]/page.tsx
* components/RsvpButton.tsx

Supporting Files:
* components/cards.tsx (EventCard)

## Feed (community)

Category: UI

Primary Files:
* components/Feed.tsx (Feed, FeedPost, Composer, PostView)
* components/Comments.tsx (comments on posts and titles, replies in the feed)
* components/social.tsx (Avatar, GgButton, ReportButton, useBlocks)
* app/community/page.tsx, app/community/[id]/page.tsx

Supporting Files:
* lib/media.ts (image shrink, upload, public URLs)
* lib/ago.ts

External Integrations:
* Supabase Postgres and Storage, from the browser

## Accounts, profiles and onboarding

Category: UI

Primary Files:
* lib/supabase.ts (browser client)
* lib/useMember.ts (signed-in member, role, `isAdmin`)
* components/AccountPanel.tsx, app/account/page.tsx
* components/MemberProfile.tsx, app/members/[id]/page.tsx
* components/Welcome.tsx, app/welcome/page.tsx

Supporting Files:
* lib/founding.ts (founding member window)
* supabase/emails/confirm-signup.html

External Integrations:
* Supabase Auth (email and password)

## Staff desk

Category: UI

Primary Files:
* components/StaffDesk.tsx (posts, reviews, events, polls editors)
* components/ReportQueue.tsx
* app/staff/page.tsx

## Command center (admin)

Category: UI

Primary Files:
* components/AdminShell.tsx (frame, role gate, password lock)
* components/AdminCenter.tsx (Insights, Members, Tools, AuditLog)
* app/admin/layout.tsx, app/admin/page.tsx, app/admin/members/page.tsx, app/admin/tools/page.tsx, app/admin/log/page.tsx

External Integrations:
* Supabase RPC: `admin_stats`, `admin_members`, `admin_set_role`, `admin_remove_member`

## Database

Category: Infra

Primary Files:
* supabase/migrations/20261116000000_initial.sql (core tables, RLS, helper views)
* supabase/migrations/20261117000000_social.sql (feed photos, reactions, profiles, blocks, storage)
* supabase/migrations/20261118000000_onboarding.sql (worlds, onboarding marker)
* supabase/migrations/20261119000000_admin.sql (admin functions, suspensions, announcements, pins)
* supabase/migrations/20261120000000_owner_and_audit.sql (owner role, audit log, admin gate)
* supabase/seed.sql

Notes:
* Applied by hand in the Supabase SQL Editor, in the order above. Shared with the phone app.
