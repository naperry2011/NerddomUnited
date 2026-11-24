# Entry Points: Nerddom United website

Generated: 2026-11-23 | commit a35f871 | by /code-map

## Root layout

Path: src/app/layout.tsx
Responsibility: Wraps every route. Loads fonts and global CSS, sets metadata and the share preview, mounts the dialog provider, the welcome nudge, header, footer and phone nav.
Invokes: SiteHeader, SiteFooter, BottomNav, Dialogs, WelcomeNudge
Depends On: src/app/globals.css, src/lib/content.ts (announcement)

## Landing page and member home

Path: src/app/page.tsx
Responsibility: One prerendered page. Visitors see the hero, the note and the join card; members see the full home.
Invokes: loaders in src/lib/content.ts and src/lib/art.ts, then HomeAudience, CrewPulse, Feed, Poll, RateIt
Depends On: Supabase (publishable key), IGDB, AniList

## Account pages (open to visitors)

Path: src/app/account/page.tsx, src/app/account/reset/page.tsx
Responsibility: Join, check your email, log in, forgot password, new password, profile editing, blocked list, account deletion.
Invokes: AccountPanel (CheckEmail, BlockedList, DeleteAccount), ResetPassword
Depends On: src/lib/supabase.ts, src/lib/useMember.ts, src/lib/authErrors.ts

## Public information pages

Path: src/app/privacy/page.tsx, src/app/account/delete/page.tsx
Responsibility: Static pages open to everyone: the privacy policy and the steps for deleting an account. Their addresses are given to app stores.
Invokes: PageIntro
Depends On: none

## Members layout

Path: src/app/(members)/layout.tsx
Responsibility: Gates every page in the folder. Opted out of instant navigation checks (`instant = false`).
Invokes: MemberGate
Depends On: src/lib/useMember.ts

## Member pages with staff content (prerendered, cached)

Path: src/app/(members)/news/**, ratings/**, events/page.tsx, campaigns/[slug]/page.tsx
Responsibility: Staff content rendered on the server, shown only after the gate lets a member through.
Invokes: loaders in src/lib/content.ts and src/lib/art.ts, src/lib/feeds.ts, then client widgets
Depends On: Supabase (publishable key), IGDB, AniList, RSS feeds

## Member pages driven from the browser

Path: src/app/(members)/community/**, members/[id]/page.tsx, welcome/page.tsx, rules/page.tsx, staff/page.tsx
Responsibility: Thin server pages that mount a client component which reads and writes Supabase as the member.
Invokes: Feed, PostView, MemberProfile, Welcome, StaffDesk
Depends On: src/lib/supabase.ts, src/lib/useMember.ts

## Command center

Path: src/app/admin/layout.tsx (plus page.tsx, members/, tools/, feedback/, log/)
Responsibility: Admin console with its own frame, role gate and password lock. Opted out of instant navigation checks.
Invokes: AdminShell, then Insights, Members, Tools, AuditLog from AdminCenter, and FeedbackInbox
Depends On: Supabase RPC functions and admin-only tables

## Art API route

Path: src/app/api/art/route.ts
Responsibility: `GET /api/art` returns cover and banner links per title slug, with open CORS. Consumed by the phone app.
Invokes: getArt() in src/lib/art.ts
Depends On: IGDB, AniList, src/lib/content.ts (title list)

## Metadata routes

Path: src/app/manifest.ts, src/app/robots.ts, src/app/icon.png, src/app/apple-icon.png
Responsibility: Web app manifest, icons, and a robots file that allows the landing page, the privacy page and the deletion steps.
Invokes: none
Depends On: public/icons/

## Response headers

Path: next.config.ts (`headers()`)
Responsibility: Security headers on every response.
Invokes: n/a
Depends On: none

## Database scripts (run by hand)

Path: supabase/migrations/*.sql, supabase/seed.sql
Responsibility: Create and change the Supabase schema, policies, functions and triggers.
Invokes: n/a (pasted into the Supabase SQL Editor)
Depends On: an existing Supabase project

## Email templates (pasted by hand)

Path: supabase/emails/confirm-signup.html, supabase/emails/reset-password.html
Responsibility: The two auth emails.
Invokes: n/a (pasted into Supabase Auth email templates)
Depends On: custom SMTP in Supabase (Resend)

## npm scripts

Path: package.json
Responsibility: `dev` (next dev), `build` (next build), `start`, `lint` (eslint).
Invokes: Next.js, ESLint
Depends On: `.env.local` for Supabase and Twitch values

## Deployment

Path: Vercel project `nerddom-united`, connected to GitHub `main`, served at www.nerddomunited.com
Responsibility: Builds and publishes on every push to `main`.
Invokes: `npm run build`
Depends On: environment variables set in Vercel (not in the repo)

## Dev preview config

Path: .claude/launch.json
Responsibility: Named dev server config `nerddom-web` (npm run dev, port 3000).
Invokes: `npm run dev`
Depends On: none
