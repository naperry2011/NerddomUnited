# Data Flow: Nerddom United website

Generated: 2026-11-16 | commit 3198efa | by /code-map

## Staff content to public pages

Source: Supabase tables `posts`, `titles`, `events`, `campaigns`, `polls`, `announcements`, views `title_scores`, `event_going`
Transport: supabase-js over HTTPS, publishable key, from the Next.js server
Processor: src/lib/content.ts (`"use cache"`, cacheLife minutes)
Storage: Next.js cache and prerendered pages
Downstream Consumers: home, news, ratings, events, campaigns pages, SiteHeader

## Cover art

Source: IGDB (via Twitch token), AniList GraphQL
Transport: HTTPS from the Next.js server, Twitch client id and secret from env
Processor: src/lib/igdb.ts, src/lib/anilist.ts, merged in src/lib/art.ts (cacheLife days, keyed by title list)
Storage: Next.js cache
Downstream Consumers: rating and news pages, `GET /api/art` (phone app)

## Outside headlines

Source: RSS feeds (Anime News Network, Polygon, Wargamer)
Transport: HTTPS fetch from the server
Processor: src/lib/feeds.ts (cacheLife hours)
Storage: Next.js cache
Downstream Consumers: src/app/news/page.tsx

## Sign up and sign in

Source: AccountPanel in the browser
Transport: supabase-js auth calls
Processor: Supabase Auth, then trigger `private.handle_new_user` creates the `profiles` row
Storage: `auth.users`, `public.profiles`, session in browser localStorage
Downstream Consumers: useMember hook, every client widget

## Member activity (ratings, votes, RSVPs, comments, feed posts, replies, GGs)

Source: client components (RateIt, Poll, RsvpButton, Comments, Feed)
Transport: supabase-js from the browser, member JWT
Processor: Postgres row level security and restrictive suspension policies
Storage: `ratings`, `poll_votes`, `rsvps`, `comments`, `threads`, `replies`, `thread_reactions`, `reply_reactions`
Downstream Consumers: the same widgets (live reads), cached score views on server pages, the phone app

## Photo upload

Source: feed composer, account and welcome avatar pickers
Transport: image shrunk in the browser (src/lib/media.ts), then Supabase Storage upload
Processor: storage policies (own folder, images only, 5 MB)
Storage: bucket `media`, path stored in `threads.image_path` or `profiles.avatar_path`
Downstream Consumers: Feed, Comments, MemberProfile, AdminCenter, the phone app

## Staff publishing

Source: StaffDesk editors
Transport: supabase-js from the browser, staff JWT
Processor: RLS staff policies (`private.is_staff`)
Storage: `posts`, `titles`, `events`, `polls`
Downstream Consumers: cached loaders in src/lib/content.ts (visible after cache refresh)

## Reports and moderation

Source: ReportButton (members), ReportQueue (staff)
Transport: supabase-js from the browser
Processor: RLS (insert own, staff read and clear), audit triggers on removals
Storage: `reports`, `admin_audit`
Downstream Consumers: staff desk Reports tab, command center Overview and Audit log

## Admin actions

Source: AdminCenter (Members, Tools)
Transport: supabase-js RPC and table writes, admin JWT
Processor: `admin_set_role`, `admin_remove_member`, RLS gated by `private.is_admin` and `private.admin_gate`, audit triggers
Storage: `profiles.role`, `suspensions`, `announcements`, `threads.pinned`, `admin_audit`
Downstream Consumers: all clients (role and suspension take effect in the database)

## Admin insights

Source: Postgres functions `admin_stats`, `admin_members`
Transport: supabase-js RPC, admin JWT
Processor: security definer SQL, returns JSON
Storage: none (computed on request)
Downstream Consumers: AdminCenter Insights and Members

## Welcome flow tracking

Source: Welcome component
Transport: supabase-js profile updates
Processor: column-level grants on `profiles`
Storage: `profiles.welcome_step`, `profiles.onboarded_at`, `profiles.worlds`
Downstream Consumers: AccountPanel redirect, `admin_stats` funnel
