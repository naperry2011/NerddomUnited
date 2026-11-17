<div align="center">

<a href="https://nerddom-united.vercel.app">
  <img src="docs/readme/home-desktop.webp" alt="The Nerddom United home page: the headline We die together, we respawn together, beside the community seal, under a dusk sky" width="100%">
</a>

# Nerddom United

**We die together, we respawn together, nerds for life.**

A home of our own for people who game, watch anime and roll dice.<br>
Our feed, our scores, our game nights. No ads. No algorithm.

[![Live site](https://img.shields.io/badge/Live-nerddom--united.vercel.app-f4b77e?style=for-the-badge&labelColor=2b2439)](https://nerddom-united.vercel.app)
&nbsp;
![Next.js](https://img.shields.io/badge/Next.js-16.4-aab4f0?style=for-the-badge&labelColor=2b2439)
![React](https://img.shields.io/badge/React-19-aab4f0?style=for-the-badge&labelColor=2b2439)
![Supabase](https://img.shields.io/badge/Supabase-Postgres%20%2B%20Auth-a8d8b9?style=for-the-badge&labelColor=2b2439)
[![Android app](https://img.shields.io/badge/Android%20app-Flutter-ffd9a8?style=for-the-badge&labelColor=2b2439)](https://github.com/naperry2011/NerddomUnitedApp)

</div>

<br>

> ### For Jordan Wright
>
> *Our brother, our friend, and the one who gave Nerddom its symbol.*
> *Lost, but never forgotten. Every time it lights up, it lights up for him.*

The seal at the top of every page was Jordan's gift to this community. It is the first thing
anyone sees when they arrive, and it powers on like a console coming to life. This whole
project is built around it.

---

## Contents

- [Why this exists](#why-this-exists)
- [A look around](#a-look-around)
- [The phone app](#the-phone-app)
- [What members can do](#what-members-can-do)
- [Running the community](#running-the-community)
- [How it is built](#how-it-is-built)
- [How it is protected](#how-it-is-protected)
- [The look](#the-look)
- [Project layout](#project-layout)
- [Run it yourself](#run-it-yourself)
- [Deploying](#deploying)
- [Roadmap](#roadmap)
- [Credits](#credits)

---

## Why this exists

Nerddom United started as a Facebook group and outgrew it. The crew wanted a place that belongs
to the people in it: no ads wedged between posts, nobody else's algorithm deciding who sees
what, and nobody's rules but our own.

So we built one. It is a website and a phone app. Both run on the same accounts and the same
data, so a rating made on a phone shows up on the site, and the other way round.

Three worlds live here, and most members belong to more than one:

| Gaming | Anime | Tabletop |
|---|---|---|
| Squad nights, backlog club, brackets | Watch parties and seasonal arguments | Campaigns, one-shots, dice |

## A look around

<table>
  <tr>
    <td width="33%"><img src="docs/readme/home-phone.webp" alt="The home page on a phone, with a bottom navigation bar"></td>
    <td width="33%"><img src="docs/readme/events-phone.webp" alt="The events page on a phone: an event card with a Count me in button"></td>
    <td width="33%"><img src="docs/readme/title-phone.webp" alt="A title page on a phone, showing artwork for an anime"></td>
  </tr>
  <tr>
    <td align="center"><b>Home</b><br>The seal, the pitch, what is next</td>
    <td align="center"><b>Events</b><br>Save your seat in one tap</td>
    <td align="center"><b>Ratings</b><br>Our score next to yours</td>
  </tr>
</table>

<img src="docs/readme/ratings-desktop.webp" alt="The ratings page on a desktop: a grid of game and anime covers, each with a Nerddom score and a Community score" width="100%">

## The phone app

<img src="docs/readme/app-icon.png" alt="The app icon: the NU from the seal on a dusk sky, its short line lit in lavender" width="96" align="right">

The app is built in Flutter and runs on Android today, with iPhone to follow. It lives in its own
repository, [NerddomUnitedApp](https://github.com/naperry2011/NerddomUnitedApp), and talks to the
same Supabase backend as this site, with no server of its own.

It opens the way the site does. The icon is the NU from the seal with its short line lit like a
power button. Tap it, and the full seal draws in and powers on.

<table>
  <tr>
    <td width="20%"><img src="docs/readme/app-launch.webp" alt="The app opening: the seal drawn on a dusk sky with its light on"></td>
    <td width="20%"><img src="docs/readme/app-home.webp" alt="The app home screen: the motto beside the seal, the next event, and a shelf of game covers"></td>
    <td width="20%"><img src="docs/readme/app-ratings.webp" alt="The ratings screen: a wall of game and anime covers, two across, each with two scores"></td>
    <td width="20%"><img src="docs/readme/app-title.webp" alt="A title screen: banner art across the top, the cover, both scores, and ten dots to give your own score"></td>
    <td width="20%"><img src="docs/readme/app-events.webp" alt="The events screen: event cards with a Count me in button"></td>
  </tr>
  <tr>
    <td align="center"><b>Launch</b><br>The seal powers on</td>
    <td align="center"><b>Home</b><br>Shelves to swipe</td>
    <td align="center"><b>Ratings</b><br>A wall of covers</td>
    <td align="center"><b>A title</b><br>Score it in one tap</td>
    <td align="center"><b>Events</b><br>Save your seat</td>
  </tr>
</table>

It is built to feel like a phone app, not a website in a frame:

| On the phone | How it behaves |
|---|---|
| Posting | A Post button floats over the feed and opens a sheet that slides up |
| GG | Double tap a post, and a GG pops up over it |
| Replies | Speech bubbles in a sheet you drag up and down |
| Scoring | Ten dots on every title. Tap one to score, tap it again to take it back. |
| Covers | Shelves you swipe sideways on Home, and a cover that grows into its own screen |
| Touch | A small vibration when you switch tabs, score, GG, post or save a seat |

## What members can do

| | Feature | How it works |
|---|---|---|
| **Feed** | Post to one shared timeline | Text and a photo, filtered by world. Photos are shrunk in the browser before upload, so they are fast on phones. |
| | Give a GG | The one reaction here. One tap to give it, one to take it back. |
| | Reply | Replies read as speech bubbles, and can earn a GG of their own. |
| **Ratings** | Score games and anime | Every title carries two numbers: the Nerddom score from staff and the Community score from members. When they disagree, that is the fun part. |
| | Read the review | A staff verdict and write-up on each title, with real cover art. |
| **Events** | Save a seat | One tap RSVP with a live count, shown in Eastern time. |
| | Follow a campaign | Tabletop campaigns get their own page: the party, the schedule and a session log. |
| **Polls** | Vote | One vote per member, changeable until the poll closes. |
| **Profile** | Make it yours | Avatar, bio, favorites, the worlds you are into, your posts and your top ratings. |
| **News** | Read the crew | Posts written by staff, plus headlines from outside outlets that link back to the original article. |
| **Safety** | Report and block | Report sends a note to staff. Block hides someone's posts and replies from you. |

### The welcome

New members do not land on a settings form. They get a four step welcome:

1. **The seal draws in and powers on**, with "Welcome. You are one of us now."
2. **Make it yours**: a photo, a line about you, and the worlds you are into.
3. **Jump in**: score three titles picked from your worlds, and save a seat at the next event.
4. **Say hi**: a half written intro post to finish and send to the feed.

Anyone who joins in the first 90 days after launch carries a **Founding member** badge on their
profile for good.

## Running the community

Three roles sit above member. Each one adds to the last.

| Role | Can do |
|---|---|
| **Staff** | Write news posts and reviews, create events, run polls, work the report queue, remove posts that break the rules |
| **Admin** | Everything staff can, plus the command center: insights, member management, suspensions, account removal, announcements, pinned posts |
| **Owner** | Everything an admin can, plus the only account that can grant or remove admin, and the only one that can read the audit log |

### The staff desk

A plain editor at `/staff` for the content that keeps the place alive: posts, reviews, events
and polls, with drafts. It also holds the report queue, where staff see what was reported, why,
and can remove it or dismiss the report.

### The command center

A separate console at `/admin` with its own frame, apart from the public site.

| Section | What it answers |
|---|---|
| **Overview** | Is the community healthy? Members, new this week, active this week, and 30 days of sign ups, posts, replies, GGs and ratings. |
| | Where do new members drop out of the welcome? |
| | What is landing: top posts, most rated titles, event turnout, live poll results. |
| | Who to thank, and who went quiet and is worth checking on. |
| **Members** | Search everyone. Change roles, suspend from posting for a set time with a reason, or remove an account. |
| **Tools** | A site wide announcement banner, and pinned posts. |
| **Audit log** | Every admin action, who did it and when. Owner only. |

The console locks itself. It asks for the password on entry and again after 15 minutes without
activity.

## How it is built

```mermaid
flowchart LR
    subgraph People
        V[Visitor]
        M[Member]
        A[Staff and admins]
    end

    subgraph Clients
        W["Website<br>Next.js on Vercel"]
        F["Phone app<br>Flutter"]
    end

    subgraph Supabase
        AU[Auth]
        DB[("Postgres<br>row level security")]
        ST["Storage<br>photos and avatars"]
    end

    subgraph Outside["Outside data"]
        I["IGDB<br>game art"]
        AL["AniList<br>anime art"]
        R[RSS headlines]
    end

    V --> W
    M --> W
    M --> F
    A --> W
    W --> AU
    W --> DB
    W --> ST
    F --> AU
    F --> DB
    F --> ST
    W --> I
    W --> AL
    W --> R
    F -. cover art .-> W
```

| Layer | Choice | Why |
|---|---|---|
| Website | Next.js 16 (App Router), React 19, TypeScript | Pages are built ahead of time and cached, so the site is fast and cheap to run |
| Styling | Tailwind CSS 4, plus a small set of hand written component styles | One place defines the look |
| Database | Supabase Postgres | Real relational data, with access rules enforced in the database itself |
| Accounts | Supabase Auth | Email and password today. Discord sign in and two step verification are planned. |
| Files | Supabase Storage | Photos and avatars, each member confined to a folder of their own |
| Hosting | Vercel | Every push to `main` publishes the site |
| Phone app | Flutter | One codebase for Android and iPhone, sharing this backend |

### Two kinds of data

The site splits its data by who writes it, and treats each kind differently.

- **Staff content** (posts, reviews, events, campaigns, polls) is read on the server and cached
  for a few minutes. Pages stay fast, and a change from the staff desk appears within a minute or
  two.
- **Member activity** (feed posts, replies, GGs, ratings, votes, RSVPs) is read and written live
  in the browser, straight to Supabase. What a member does shows up at once.

This is also what makes the phone app straightforward: every rule about who may do what lives in
the database, so the app talks to the same backend with no server of its own.

The one thing the app asks this site for is cover art. Game art is fetched with a private key,
and a phone app must never carry one. So the site exposes the image links it already shows on the
ratings pages at `/api/art`, and the app reads them from there.

## How it is protected

Hiding a button protects nothing. Every rule here is enforced by the database, which checks who
is asking on every single request.

| Layer | What it does |
|---|---|
| **Row level security on every table** | Anyone can read published content. A member can only write their own posts, ratings, votes and RSVPs. Only staff can publish. |
| **Publishable key only** | The website and the app carry only the public key, which can do nothing the rules above do not allow. No secret key exists in this codebase or in the deployment. |
| **Roles cannot be self granted** | The role column cannot be written from the site at all. Role changes go through a database function that checks the caller. |
| **Owner grants admin** | Only the owner can make or unmake an admin. There can only ever be one owner. |
| **Suspensions bind everywhere** | A suspended member is refused by the database, so it holds in the app as well as the site. |
| **Audit log** | Written by database triggers, never by the site. Nobody can insert, edit or delete an entry. Only the owner can read it. |
| **One gate for admin powers** | Every admin action passes through a single database function. Switching on two step verification later means changing that one function. |
| **Storage rules** | Images only, 5 MB at most, and each member can write only inside their own folder. |
| **Emails stay private** | Member emails are never shown in the site, including in the command center. |

## The look

The design is called **late night**: a room with the lamp on at 1 AM. It was chosen over seven
other directions because it could not be mistaken for a template.

| Element | Treatment |
|---|---|
| Ground | Deep plum with a light film grain |
| Sky | A dusk gradient behind the top of the home page, from night down to the last of the sunset |
| Panels | A drawn cream outline and a hard shadow, echoing the ink lines of the character art |
| Buttons | Pills with a hard shadow that press down when clicked |
| Labels | Handwritten and slightly tilted, like a note stuck on |
| Replies | Speech bubbles |

| Token | Value | Used for |
|---|---|---|
| Night | `#2b2439` | Page ground |
| Panel | `#382f4b` | Cards |
| Line | `#f3e4d2` | Outlines and text |
| Peach | `#f4b77e` | Primary actions |
| Periwinkle | `#aab4f0` | Gaming, links |
| Rose | `#f0959b` | Anime |
| Sage | `#a8d8b9` | Tabletop |
| Butter | `#ffd9a8` | Off-topic, highlights |

| Typeface | Role |
|---|---|
| Zen Maru Gothic | Headings |
| Hanken Grotesk | Body text |
| Caveat | Handwritten labels |
| Cormorant Garamond (italic) | The dedication, and nothing else |

### Two things that are never changed

**The seal.** It was redrawn from a photograph of the original and approved by eye. Its shapes
live in `src/components/seal-paths.ts`, which is generated and must not be edited by hand. Its
motion and finish may change. The drawing may not.

**The panda.** The community has four characters: a captain, a cat, a wolf and a panda. The
panda is Jordan. It stands beside his dedication in the footer, and it is not used anywhere
else: not as a mascot, not as an illustration, not as filler.

## Project layout

```
nerddom-united/
├── src/
│   ├── app/                    Pages
│   │   ├── page.tsx              Home
│   │   ├── news/                 Staff posts and outside headlines
│   │   ├── ratings/              Titles, scores and reviews
│   │   ├── events/               Events and RSVPs
│   │   ├── campaigns/            Tabletop campaign pages
│   │   ├── community/            The feed, and single posts
│   │   ├── members/              Member profiles
│   │   ├── account/              Sign up, log in, edit profile
│   │   ├── welcome/              The four step welcome
│   │   ├── staff/                The staff desk
│   │   ├── admin/                The command center
│   │   ├── api/art/              Cover art for the phone app
│   │   └── globals.css           The whole look, in one file
│   ├── components/             Interface pieces
│   │   ├── Seal.tsx              The animated seal
│   │   ├── Feed.tsx              Timeline, composer, single post
│   │   ├── AdminShell.tsx        The console frame and its lock
│   │   └── ...
│   └── lib/                    Data and helpers
│       ├── content.ts            Cached staff content
│       ├── supabase.ts           The browser client
│       ├── useMember.ts          Who is signed in, and their role
│       ├── igdb.ts, anilist.ts   Cover art
│       └── feeds.ts              Outside headlines
├── supabase/
│   ├── migrations/             The database, as SQL, in order
│   ├── seed.sql                Starting content
│   └── emails/                 Email templates
├── public/
│   ├── brand/                  The seal
│   └── characters/             The crew
└── docs/readme/                Images for this page
```

The phone app is a separate project: [NerddomUnitedApp](https://github.com/naperry2011/NerddomUnitedApp).

## Run it yourself

You need [Node.js](https://nodejs.org) 20.9 or newer and a [Supabase](https://supabase.com) project.

**1. Install**

```bash
npm install
```

**2. Add your keys.** Create a file named `.env.local` in the project root. It is ignored by git
and must never be committed.

| Name | Where it comes from | Needed |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase, under Connect | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase, the key starting `sb_publishable_` | Yes |
| `TWITCH_CLIENT_ID` | A Twitch developer application | For game art |
| `TWITCH_CLIENT_SECRET` | The same application | For game art |

Use the publishable key only. Do not put a Supabase secret key (`sb_secret_`) in this project.
Without the Twitch values the site still runs, and games fall back to a drawn cover.

**3. Build the database.** In the Supabase SQL Editor, run each file in order:

| Order | File | Adds |
|---|---|---|
| 1 | `migrations/20261116000000_initial.sql` | Members, titles, ratings, posts, comments, events, polls |
| 2 | `seed.sql` | Starting content |
| 3 | `migrations/20261117000000_social.sql` | Feed photos, GG reactions, profiles, blocking, storage |
| 4 | `migrations/20261118000000_onboarding.sql` | Worlds and the welcome flow |
| 5 | `migrations/20261119000000_admin.sql` | Insights, suspensions, announcements, pinned posts |
| 6 | `migrations/20261120000000_owner_and_audit.sql` | The owner role and the audit log |

Each file is wrapped in a transaction, so a failure changes nothing.

**4. Start it**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and create an account. The first admin has
to be set by hand, once, in the SQL Editor. After that, roles are managed from the command
center.

**Checks to run before pushing**

```bash
npx tsc --noEmit
```

```bash
npm run lint
```

```bash
npm run build
```

## Deploying

The site deploys to Vercel from the `main` branch. Every push publishes.

- Set the four values from the table above under **Settings > Environment Variables**. They do
  not travel with the code.
- In Supabase, set the **Site URL** and **Redirect URLs** to the live address, or confirmation
  emails will send new members to a dead page.
- Database changes are never applied automatically. Each one is a file in
  `supabase/migrations/`, run by hand in the SQL Editor.

## Roadmap

**Done**

- [x] Website: home, news, ratings, events, campaigns
- [x] Real game and anime artwork
- [x] The seal, redrawn and animated
- [x] Accounts, profiles and avatars
- [x] The feed, with photos, GGs and replies
- [x] Ratings, polls, comments and RSVPs
- [x] The four step welcome and founding member badge
- [x] Staff desk and report queue
- [x] Command center, owner role and audit log
- [x] The late night look
- [x] Live on the web
- [x] The phone app on Android: launch with the seal, home, feed, ratings, events, news
- [x] Posting, replies, GGs, scoring and RSVPs from the phone

**Next**

- [ ] The phone app on iPhone
- [ ] Photos, profiles and the welcome flow in the app
- [ ] The app in the Play Store
- [ ] Two step verification for admins, with an authenticator app
- [ ] Notifications and mentions
- [ ] Sign in with Discord, and a live count of who is online
- [ ] Real news, reviews and events in place of the samples

**Later**

- [ ] Direct messages
- [ ] More than one photo per post

## Credits

**The seal** was given to the community by Jordan Wright. The lettering in the redraw uses
Arvo and Bebas Neue as the closest matches to the original.

**Character artwork** belongs to the Nerddom United community.

**Game artwork and details** come from [IGDB](https://www.igdb.com).
**Anime artwork and details** come from [AniList](https://anilist.co).

**Outside headlines** are shown as a headline, a source and a link back to the original
article, from outlets whose terms allow it: [Anime News Network](https://www.animenewsnetwork.com),
[Polygon](https://www.polygon.com) and [Wargamer](https://www.wargamer.com).

**Built with** [Next.js](https://nextjs.org), [Supabase](https://supabase.com),
[Tailwind CSS](https://tailwindcss.com) and [Vercel](https://vercel.com). Typefaces from
[Google Fonts](https://fonts.google.com).

---

<div align="center">

**We die together, we respawn together, nerds for life.**

</div>
