# Import Graph Summary: Nerddom United website

Generated: 2026-11-16 | commit 3198efa | by /code-map

Paths are under `src/`. No circular imports were found.

## Core Dependency Nodes

* lib/supabase.ts (browser client, imported by about 15 files: every client widget and lib/media.ts, lib/useMember.ts)
* lib/useMember.ts (signed-in member and role, about 13 importers)
* lib/content.ts (server loaders, imported by every public page, SiteChrome and lib/art.ts)
* lib/data.ts (shared types and channel labels, imported by content, cards, feeds, Cover, ChannelFilter, Feed, MemberProfile)
* components/cards.tsx (Chip, Scores, TitleCard, PostCard, EventCard)
* components/SiteChrome.tsx (PageIntro is imported by most pages)
* lib/art.ts (imported by the pages that show covers and by the art API route)
* app/globals.css (class names used across nearly every component)

## Broadly Reused Utilities

* components/social.tsx (Avatar, GgButton, ReportButton, useBlocks)
* components/Dialogs.tsx (`useAsk`, used by Feed, social, ReportQueue, StaffDesk, AdminCenter)
* lib/media.ts (image upload and URLs)
* lib/ago.ts (relative time)

## Layering

* Server-only: lib/content.ts, lib/art.ts, lib/igdb.ts, lib/anilist.ts, lib/feeds.ts
* Client-only: lib/supabase.ts usage, lib/useMember.ts, all `"use client"` components
* Shared by both: lib/data.ts, lib/founding.ts, lib/ago.ts, the URL helper in lib/media.ts

## Potential Refactor Risk Areas

* app/globals.css (one file defines the look through shared class names; a change to `.card`, `.chip`, `.btn-*` or the color tokens reaches every page, and `.console` overrides depend on them)
* lib/useMember.ts (the `Member` shape and role strings are read in many components; role names must match the database check constraint)
* lib/content.ts (output shapes in lib/data.ts are consumed by pages and by lib/art.ts; errors thrown inside cached loaders fail prerendering)
* components/AdminCenter.tsx (four sections in one file, coupled to the JSON shapes returned by the `admin_stats` and `admin_members` SQL functions)
* components/Feed.tsx and components/Comments.tsx (PostgREST embeds name the foreign key, e.g. `profiles!threads_user_id_fkey`; they depend on constraint names in the migrations)
* components/seal-paths.ts (generated data also copied into the phone app; not for hand edits)
* supabase/migrations (table, column and function names are referenced as strings across client components and by the separate phone app)
