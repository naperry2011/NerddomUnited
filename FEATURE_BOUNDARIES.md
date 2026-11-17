# Feature Boundaries: Nerddom United website

Generated: 2026-11-16 | commit 3198efa | by /code-map

## Staff content loaders (lib/content.ts)

Owns: server reads of staff-published content and public counts, their caching, mapping rows to the shapes in lib/data.ts
Does NOT Own: member activity, auth, any writes
Communicates With: Supabase (read only), public pages, SiteChrome, lib/art.ts
Isolation Level: Strong

## Art and headlines (lib/art.ts, igdb.ts, anilist.ts, feeds.ts, app/api/art)

Owns: fetching and caching cover art and RSS headlines, the Twitch credentials, the public art endpoint
Does NOT Own: which titles exist (comes from lib/content.ts), rendering
Communicates With: IGDB, AniList, RSS hosts, pages, the phone app
Isolation Level: Strong

## Auth and member identity (lib/supabase.ts, lib/useMember.ts)

Owns: the browser Supabase client, session state, the current member's name and role
Does NOT Own: permission enforcement (the database does), profile editing UI
Communicates With: Supabase Auth, `profiles`, every client component
Isolation Level: Moderate

## Accounts, profiles, onboarding (AccountPanel, MemberProfile, Welcome)

Owns: sign up and log in forms, profile editing, avatar upload, the welcome steps, founding member rule
Does NOT Own: role changes, suspensions
Communicates With: Supabase Auth, `profiles`, Storage, Feed (profile posts)
Isolation Level: Moderate

## Feed and conversation (Feed, Comments, social)

Owns: timeline, composer, single post view, comments and replies, GG reactions, report and block controls
Does NOT Own: moderation decisions, pinning rules (admin), staff news posts
Communicates With: `threads`, `replies`, `comments`, reaction tables, `blocks`, `reports`, Storage
Isolation Level: Moderate

## Ratings, polls, RSVPs (RateIt, Poll, RsvpButton)

Owns: a member's own score, vote and seat, with optimistic updates
Does NOT Own: aggregate scores shown on cached pages (lib/content.ts)
Communicates With: `ratings`, `poll_votes`, `poll_tallies`, `rsvps`
Isolation Level: Strong

## Staff desk (StaffDesk, ReportQueue)

Owns: editors for posts, reviews, events and polls, the report queue
Does NOT Own: campaigns editing, member management, insights
Communicates With: `posts`, `titles`, `events`, `polls`, `reports`, and content removal on feed tables
Isolation Level: Moderate

## Command center (AdminShell, AdminCenter)

Owns: the console frame, role gate and screen lock, insights, member list, role changes, suspensions, account removal, announcements, pinned list, audit log view
Does NOT Own: the checks themselves (SQL functions and RLS), the public header and footer (hidden via CSS)
Communicates With: admin RPC functions, `suspensions`, `announcements`, `threads.pinned`, `admin_audit`
Isolation Level: Moderate

## Site shell and look (layout, globals.css, SiteChrome, BottomNav, Dialogs)

Owns: page frame, navigation, the visual language, the dedication, shared dialogs
Does NOT Own: page content, data
Communicates With: every page and component through class names and providers
Isolation Level: Weak (shared class names couple it to everything)

## The seal and characters (Seal, seal-paths, SealStage, Character)

Owns: the seal drawing and its animation, the character images and their placement helper
Does NOT Own: where they appear (pages decide)
Communicates With: globals.css keyframes, home page, footer, Welcome, account page
Isolation Level: Strong

## Database (supabase/)

Owns: schema, row level security, roles and the admin gate, audit triggers, storage policies, seed content
Does NOT Own: applying itself (run by hand), any UI
Communicates With: the website and the separate phone app, both by table, column and function name
Isolation Level: Strong
