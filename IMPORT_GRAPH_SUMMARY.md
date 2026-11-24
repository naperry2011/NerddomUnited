# Import Graph Summary: Nerddom United website

Generated: 2026-11-23 | commit a35f871 | by /code-map

Paths are under `src/`. No circular imports were found.

## Core Dependency Nodes

* lib/supabase.ts (browser client, imported by every client widget and by lib/media.ts, lib/useMember.ts)
* lib/useMember.ts (signed-in member and role; imported by the gate, the header, the phone nav and most widgets)
* lib/content.ts (server loaders, imported by every page that shows staff content, SiteChrome and lib/art.ts)
* lib/data.ts (shared types and channel labels, imported by content, cards, feeds, Cover, ChannelFilter, Feed, MemberProfile)
* components/cards.tsx (Chip, Scores, TitleCard, PostCard, EventCard)
* components/SiteChrome.tsx (PageIntro is imported by most pages)
* components/HomeAudience.tsx (`MemberOnly`, `VisitorOnly`, used by the home page and SiteChrome)
* lib/art.ts (imported by the pages that show covers and by the art API route)
* app/globals.css (class names used across nearly every component)

## Broadly Reused Utilities

* components/social.tsx (Avatar, GgButton, ReportButton, useBlocks)
* components/Dialogs.tsx (`useAsk`, used by Feed, Comments, social, FeedbackButton, ReportQueue, StaffDesk, AdminCenter)
* lib/media.ts (image upload and URLs)
* lib/authErrors.ts (AccountPanel, ResetPassword)
* lib/ago.ts (relative time)
* lib/rules.ts (the house rules; the phone app keeps its own copy in lib/rules.dart)

## Layering

* Server-only: lib/content.ts, lib/art.ts, lib/igdb.ts, lib/anilist.ts, lib/feeds.ts
* Client-only: lib/supabase.ts usage, lib/useMember.ts, all `"use client"` components
* Shared by both: lib/data.ts, lib/founding.ts, lib/ago.ts, the URL helper in lib/media.ts

## Cross-component events (not imports)

* `nu-account-mode` (window event): AccountButton tells AccountPanel which form to show
* `nu-profile-changed` (window event): AccountPanel tells every useMember instance to reload the profile
* Supabase's cross-tab session sync: opening the confirmation link in one tab signs in a tab waiting on CheckEmail

## Potential Refactor Risk Areas

* app/globals.css (one file defines the look through shared class names; a change to `.card`, `.chip`, `.btn-*` or the color tokens reaches every page, and `.console` overrides depend on them)
* lib/useMember.ts (the `Member` shape and role strings are read in many components; role names must match the database check constraint; each caller creates its own subscription)
* lib/content.ts (runs as an anonymous visitor, so it can only read what the members only migration leaves open; errors thrown inside cached loaders fail prerendering)
* app/(members)/ (the folder is the gate: a page placed outside it is visible to visitors)
* components/WelcomeNudge.tsx (redirects from every page; its skip list of paths must include any page an unfinished member needs to reach)
* components/AdminCenter.tsx (four sections in one file, coupled to the JSON shapes returned by the `admin_stats` and `admin_members` SQL functions)
* components/Feed.tsx and components/Comments.tsx (PostgREST embeds name the foreign key, e.g. `profiles!threads_user_id_fkey`; they depend on constraint names in the migrations)
* components/seal-paths.ts (generated data also copied into the phone app; not for hand edits)
* supabase/migrations (table, column and function names are referenced as strings across client components and by the separate phone app)
