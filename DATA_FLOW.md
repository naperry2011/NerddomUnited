# Data Flow: Nerddom United website

Generated: 2026-11-23 | commit a35f871 | by /code-map

## Staff content to pages

Source: Supabase tables `posts`, `titles`, `events`, `campaigns`, `polls`, `announcements`, views `title_scores`, `event_going`
Transport: supabase-js over HTTPS, publishable key, from the Next.js server (as an anonymous visitor)
Processor: src/lib/content.ts (`"use cache"`, cacheLife minutes)
Storage: Next.js cache and prerendered pages
Downstream Consumers: home, news, ratings, events, campaigns pages, SiteHeader

## Members only gate

Source: browser session (supabase-js, localStorage)
Transport: src/lib/useMember.ts
Processor: components/MemberGate.tsx for whole pages, `MemberOnly` and `VisitorOnly` for parts of the home page
Storage: none
Downstream Consumers: every page under src/app/(members)/, the header links, BottomNav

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
Downstream Consumers: news page

## Sign up and sign in

Source: AccountPanel in the browser
Transport: supabase-js auth calls
Processor: Supabase Auth, then trigger `private.handle_new_user` creates the `profiles` row; errors mapped by src/lib/authErrors.ts
Storage: `auth.users`, `public.profiles`, session in browser localStorage (per site address)
Downstream Consumers: useMember hook, every client widget

## Email confirmation

Source: AccountPanel sign-up, then CheckEmail
Transport: Supabase Auth email through Resend SMTP, link back to `/account`; `auth.resend` for another copy
Processor: the link signs the browser in and other open tabs pick it up; "I have confirmed" logs in with the password held in memory. A repeat sign-up is recognised by a returned user with no identities.
Storage: `auth.users`
Downstream Consumers: useMember, then the welcome

## Password reset

Source: AccountPanel (forgot password)
Transport: Supabase Auth email through Resend SMTP, link back to `/account/reset`
Processor: src/lib/supabase.ts reads the link's hash, ResetPassword sets the new password
Storage: `auth.users`
Downstream Consumers: the member's session

## Member activity (ratings, votes, RSVPs, comments, feed posts, replies, GGs, edits)

Source: client components (RateIt, Poll, RsvpButton, Comments, Feed)
Transport: supabase-js from the browser, member JWT
Processor: row level security, restrictive suspension policies, edit guard triggers
Storage: `ratings`, `poll_votes`, `rsvps`, `comments`, `threads`, `replies`, `thread_reactions`, `reply_reactions`
Downstream Consumers: the same widgets (live reads, members only), totals views on server pages, the phone app

## Community pulse

Source: `profiles`, `threads`
Transport: supabase-js from the browser, member JWT
Processor: components/CrewPulse.tsx
Storage: none
Downstream Consumers: member home page

## Photo upload

Source: feed composer, account and welcome avatar pickers
Transport: image shrunk in the browser (src/lib/media.ts), then Supabase Storage upload
Processor: storage policies (own folder, images only, 5 MB)
Storage: bucket `media`, path stored in `threads.image_path` or `profiles.avatar_path`
Downstream Consumers: Feed, Comments, MemberProfile, AdminCenter, the phone app

## Feedback

Source: FeedbackButton (website), the phone app
Transport: supabase-js insert, member JWT
Processor: RLS (members insert their own, admins read, resolve, delete)
Storage: `feedback`
Downstream Consumers: FeedbackInbox in the command center

## Staff publishing

Source: StaffDesk editors
Transport: supabase-js from the browser, staff JWT
Processor: RLS staff policies (`private.is_staff`)
Storage: `posts`, `titles`, `events`, `polls`
Downstream Consumers: cached loaders in src/lib/content.ts (visible after cache refresh)

## Reports and moderation

Source: ReportButton (members), ReportQueue (staff)
Transport: supabase-js from the browser
Processor: RLS (insert own, staff read and clear; blocks on staff are refused), audit triggers on removals of someone else's content
Storage: `reports`, `admin_audit`
Downstream Consumers: staff desk Reports tab, command center Overview and Audit log

## Admin actions

Source: AdminCenter (Members, Tools), Pin on feed posts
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
Storage: `profiles.welcome_step`, `profiles.rules_agreed_at`, `profiles.onboarded_at`
Downstream Consumers: WelcomeNudge (any page) and AccountPanel redirects, `admin_stats` funnel, the phone app's gate

## Account deletion

Source: DeleteAccount on the account page (and the phone app)
Transport: Storage file removal, then supabase-js RPC `delete_my_account`, member JWT
Processor: security definer SQL deletes the caller's own `auth.users` row, refuses the owner, writes one audit line
Storage: cascades through `profiles` to everything the member made
Downstream Consumers: command center Audit log
