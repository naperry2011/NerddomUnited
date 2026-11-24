# Feature Boundaries: Nerddom United website

Generated: 2026-11-23 | commit a35f871 | by /code-map

## Staff content loaders (lib/content.ts)

Owns: server reads of staff-published content and the two totals views, their caching, mapping rows to the shapes in lib/data.ts
Does NOT Own: member activity, member counts, auth, any writes
Communicates With: Supabase (read only, as a visitor), pages, SiteChrome, lib/art.ts
Isolation Level: Strong

## Art and headlines (lib/art.ts, igdb.ts, anilist.ts, feeds.ts, app/api/art)

Owns: fetching and caching cover art and RSS headlines, the Twitch credentials, the public art endpoint
Does NOT Own: which titles exist (comes from lib/content.ts), rendering
Communicates With: IGDB, AniList, RSS hosts, pages, the phone app
Isolation Level: Strong

## Members only gate (app/(members)/layout.tsx, MemberGate, MemberOnly, VisitorOnly)

Owns: what a visitor may see on screen
Does NOT Own: what a visitor may read from the database (row level security does), the command center's stricter gate
Communicates With: lib/useMember.ts, every page in the folder, the home page, the header and phone nav
Isolation Level: Strong

## Auth and member identity (lib/supabase.ts, lib/useMember.ts, lib/authErrors.ts)

Owns: the browser Supabase client, session state, the current member's name and role, plain wording for auth errors
Does NOT Own: permission enforcement (the database does), profile editing UI
Communicates With: Supabase Auth, `profiles`, every client component
Isolation Level: Moderate

## Accounts, profiles, onboarding (AccountPanel, CheckEmail, ResetPassword, MemberProfile, Welcome, WelcomeNudge, BlockedList, DeleteAccount)

Owns: sign up, the check your email screen, log in, forgot and reset password forms, profile editing, avatar upload, the welcome steps and the nudge into them, the house rules text, the blocked list, self-serve account deletion, founding member rule
Does NOT Own: role changes, suspensions, sending email (Supabase and Resend), the deletion itself (SQL function)
Communicates With: Supabase Auth, `profiles`, `blocks`, Storage, RPC `delete_my_account`, Feed (profile posts)
Isolation Level: Moderate

## Feed and conversation (Feed, Comments, social)

Owns: timeline, composer, single post view, editing own posts, comments and replies, GG reactions, report and block controls
Does NOT Own: moderation decisions, who may pin (admin, enforced by trigger), staff news posts
Communicates With: `threads`, `replies`, `comments`, reaction tables, `blocks`, `reports`, Storage
Isolation Level: Moderate

## Ratings, polls, RSVPs (RateIt, Poll, RsvpButton)

Owns: a member's own score, vote and seat, with optimistic updates
Does NOT Own: aggregate scores shown on cached pages (lib/content.ts)
Communicates With: `ratings`, `poll_votes`, `poll_tallies`, `rsvps`
Isolation Level: Strong

## Community pulse (CrewPulse)

Owns: member count, posts this week and new faces on the member home
Does NOT Own: the next event's data (passed in from the server page)
Communicates With: `profiles`, `threads`
Isolation Level: Strong

## Feedback (FeedbackButton, FeedbackInbox)

Owns: sending a note, the admin inbox with resolve and delete
Does NOT Own: who may read notes (RLS)
Communicates With: `feedback`, Dialogs (send form), the command center frame
Isolation Level: Strong

## Staff desk (StaffDesk, ReportQueue)

Owns: editors for posts, reviews, events and polls, the report queue
Does NOT Own: campaigns editing, member management, insights
Communicates With: `posts`, `titles`, `events`, `polls`, `reports`, and content removal on feed tables
Isolation Level: Moderate

## Command center (AdminShell, AdminCenter)

Owns: the console frame, role gate and screen lock, insights, member list, role changes, suspensions, account removal, announcements, pinned list, audit log view
Does NOT Own: the checks themselves (SQL functions and RLS), the public header and footer (hidden via CSS), the feedback inbox component
Communicates With: admin RPC functions, `suspensions`, `announcements`, `threads.pinned`, `admin_audit`
Isolation Level: Moderate

## Site shell and look (layout, globals.css, SiteChrome, BottomNav, AccountButton, Dialogs)

Owns: page frame, navigation, the visual language, the dedication, shared dialogs, share preview metadata
Does NOT Own: page content, data
Communicates With: every page and component through class names and providers
Isolation Level: Weak (shared class names couple it to everything)

## The seal and characters (Seal, seal-paths, SealStage, Character)

Owns: the seal drawing and its animation, the character images and their placement helper
Does NOT Own: where they appear (pages decide)
Communicates With: globals.css keyframes, home page, footer, Welcome, account page
Isolation Level: Strong

## Public information pages (app/privacy, app/account/delete)

Owns: the privacy policy and the account deletion steps, as static text
Does NOT Own: any data or behaviour; they describe what other parts do and must be kept in step with them
Communicates With: nothing
Isolation Level: Strong

## Database (supabase/)

Owns: schema, row level security including the members only rule and the staff block rule, roles and the admin gate, edit guards, audit triggers, account deletion, storage policies, seed content, email templates
Does NOT Own: applying itself (run by hand), any UI
Communicates With: the website and the separate phone app, both by table, column and function name
Isolation Level: Strong
