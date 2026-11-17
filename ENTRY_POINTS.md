# Entry Points: Nerddom United website

Generated: 2026-11-16 | commit 3198efa | by /code-map

## Root layout

Path: src/app/layout.tsx
Responsibility: Wraps every route. Loads fonts and global CSS, mounts the dialog provider, header, footer and phone nav.
Invokes: SiteHeader, SiteFooter, BottomNav, Dialogs
Depends On: src/app/globals.css, src/lib/content.ts (announcement)

## Public pages (prerendered, cached)

Path: src/app/page.tsx, src/app/news/**, src/app/ratings/**, src/app/events/page.tsx, src/app/campaigns/[slug]/page.tsx
Responsibility: Staff content, rendered on the server.
Invokes: loaders in src/lib/content.ts and src/lib/art.ts, then client widgets for member activity
Depends On: Supabase (publishable key), IGDB, AniList, RSS feeds

## Client-driven pages

Path: src/app/community/**, src/app/members/[id]/page.tsx, src/app/account/page.tsx, src/app/welcome/page.tsx, src/app/staff/page.tsx
Responsibility: Thin server pages that mount a client component which reads and writes Supabase from the browser.
Invokes: Feed, PostView, MemberProfile, AccountPanel, Welcome, StaffDesk
Depends On: src/lib/supabase.ts, src/lib/useMember.ts

## Command center

Path: src/app/admin/layout.tsx (plus page.tsx, members/, tools/, log/)
Responsibility: Admin console with its own frame. Opted out of instant navigation checks (`instant = false`).
Invokes: AdminShell, then Insights, Members, Tools, AuditLog from AdminCenter
Depends On: Supabase RPC functions and admin-only tables

## Art API route

Path: src/app/api/art/route.ts
Responsibility: `GET /api/art` returns cover and banner links per title slug, with open CORS. Consumed by the phone app.
Invokes: getArt() in src/lib/art.ts
Depends On: IGDB, AniList, src/lib/content.ts (title list)

## Metadata routes

Path: src/app/manifest.ts, src/app/icon.png, src/app/apple-icon.png
Responsibility: Web app manifest and icons.
Invokes: none
Depends On: public/icons/

## Database scripts (run by hand)

Path: supabase/migrations/*.sql, supabase/seed.sql
Responsibility: Create and change the Supabase schema, policies, functions and triggers.
Invokes: n/a (pasted into the Supabase SQL Editor)
Depends On: an existing Supabase project

## npm scripts

Path: package.json
Responsibility: `dev` (next dev), `build` (next build), `start`, `lint` (eslint).
Invokes: Next.js, ESLint
Depends On: `.env.local` for Supabase and Twitch values

## Deployment

Path: Vercel project `nerddom-united`, connected to GitHub `main`
Responsibility: Builds and publishes on every push to `main`.
Invokes: `npm run build`
Depends On: environment variables set in Vercel (not in the repo)

## Dev preview config

Path: .claude/launch.json
Responsibility: Named dev server config `nerddom-web` (npm run dev, port 3000).
Invokes: `npm run dev`
Depends On: none
