-- Nerddom United: tables, access rules and helper views.
-- Run once in the Supabase SQL Editor, before seed.sql.
--
-- Access model:
--   anyone          reads published content, comments, threads and scores
--   signed-in member writes only their own ratings, comments, votes, RSVPs, threads
--   staff and admin publish posts, reviews, events, campaigns and polls, and moderate

begin;

create schema if not exists private;

-- Members -------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 24),
  role text not null default 'member' check (role in ('member', 'staff', 'admin')),
  created_at timestamptz not null default now()
);

create function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('staff', 'admin')
  );
$$;

-- Every new account gets a profile. The name comes from the sign-up form or
-- the Discord account, and falls back to a safe default so sign-up never fails.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  wanted text;
begin
  wanted := btrim(coalesce(
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, ''), '@', 1)
  ));
  wanted := left(wanted, 24);
  if char_length(wanted) < 2 then
    wanted := 'Nerd ' || left(new.id::text, 6);
  end if;
  insert into public.profiles (id, display_name) values (new.id, wanted);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Ratings ---------------------------------------------------------------------

create table public.titles (
  slug text primary key,
  channel text not null check (channel in ('gaming', 'anime')),
  name text not null,
  kind text not null,
  year int,
  search text,
  staff_score numeric(3, 1) not null check (staff_score between 0 and 10),
  reviewer text not null,
  verdict text not null,
  review text[] not null default '{}',
  published boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.ratings (
  title_slug text not null references public.titles (slug) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  score int not null check (score between 1 and 10),
  updated_at timestamptz not null default now(),
  primary key (title_slug, user_id)
);

-- News ------------------------------------------------------------------------

create table public.posts (
  slug text primary key,
  channel text not null check (channel in ('gaming', 'anime', 'tabletop', 'offtopic')),
  title text not null,
  blurb text not null,
  author_name text not null,
  author_id uuid references public.profiles (id) on delete set null,
  published_at timestamptz not null default now(),
  read_mins int not null default 3 check (read_mins > 0),
  art_from text references public.titles (slug) on delete set null,
  body text[] not null default '{}',
  published boolean not null default true
);

create table public.comments (
  id bigint generated always as identity primary key,
  target_type text not null check (target_type in ('post', 'title')),
  target_slug text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index comments_target_idx on public.comments (target_type, target_slug, created_at);

-- Community -------------------------------------------------------------------

create table public.threads (
  id bigint generated always as identity primary key,
  channel text not null check (channel in ('gaming', 'anime', 'tabletop', 'offtopic')),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  body text not null check (char_length(btrim(body)) between 1 and 5000),
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

create index threads_active_idx on public.threads (last_active_at desc);

create table public.replies (
  id bigint generated always as identity primary key,
  thread_id bigint not null references public.threads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index replies_thread_idx on public.replies (thread_id, created_at);

create function private.touch_thread()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.threads set last_active_at = new.created_at where id = new.thread_id;
  return new;
end;
$$;

create trigger on_reply_created
  after insert on public.replies
  for each row execute function private.touch_thread();

-- Events ----------------------------------------------------------------------

create table public.campaigns (
  slug text primary key,
  name text not null,
  system text not null,
  dm text not null,
  schedule text not null,
  seats text not null,
  pitch text not null,
  party jsonb not null default '[]',
  log jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table public.events (
  slug text primary key,
  channel text not null check (channel in ('gaming', 'anime', 'tabletop', 'offtopic')),
  starts_at timestamptz not null,
  title text not null,
  detail text not null,
  location text not null,
  campaign_slug text references public.campaigns (slug) on delete set null,
  published boolean not null default true
);

create index events_starts_idx on public.events (starts_at);

create table public.rsvps (
  event_slug text not null references public.events (slug) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_slug, user_id)
);

-- Polls -----------------------------------------------------------------------

create table public.polls (
  id bigint generated always as identity primary key,
  question text not null,
  options text[] not null check (cardinality(options) between 2 and 8),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.poll_votes (
  poll_id bigint not null references public.polls (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  option_index int not null check (option_index between 0 and 7),
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id)
);

-- Moderation ------------------------------------------------------------------

create table public.reports (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  target_type text not null check (target_type in ('comment', 'thread', 'reply')),
  target_id bigint not null,
  reason text not null check (char_length(btrim(reason)) between 1 and 500),
  created_at timestamptz not null default now()
);

-- Totals the pages show -------------------------------------------------------

create view public.title_scores with (security_invoker = true) as
  select title_slug, round(avg(score), 1) as community, count(*)::int as votes
  from public.ratings
  group by title_slug;

create view public.event_going with (security_invoker = true) as
  select event_slug, count(*)::int as going
  from public.rsvps
  group by event_slug;

create view public.poll_tallies with (security_invoker = true) as
  select poll_id, option_index, count(*)::int as votes
  from public.poll_votes
  group by poll_id, option_index;

create view public.thread_reply_counts with (security_invoker = true) as
  select thread_id, count(*)::int as replies
  from public.replies
  group by thread_id;

-- Privileges: start from nothing, then grant only what each role needs --------

revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;

grant usage on schema private to anon, authenticated;
grant execute on function private.is_staff() to anon, authenticated;

grant select on
  public.profiles, public.titles, public.ratings, public.posts, public.comments,
  public.threads, public.replies, public.campaigns, public.events, public.rsvps,
  public.polls, public.poll_votes,
  public.title_scores, public.event_going, public.poll_tallies, public.thread_reply_counts
to anon, authenticated;

-- Members may rename themselves. The role column is never writable from the site.
grant update (display_name) on public.profiles to authenticated;

grant insert, update, delete on public.ratings, public.poll_votes to authenticated;
grant insert, delete on public.rsvps, public.comments, public.threads, public.replies to authenticated;
grant insert on public.reports to authenticated;
grant select, delete on public.reports to authenticated;

grant insert, update, delete on
  public.titles, public.posts, public.campaigns, public.events, public.polls
to authenticated;

-- Row level security ----------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.titles enable row level security;
alter table public.ratings enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.threads enable row level security;
alter table public.replies enable row level security;
alter table public.campaigns enable row level security;
alter table public.events enable row level security;
alter table public.rsvps enable row level security;
alter table public.polls enable row level security;
alter table public.poll_votes enable row level security;
alter table public.reports enable row level security;

create policy "profiles are public" on public.profiles
  for select to anon, authenticated using (true);
create policy "members rename themselves" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "published titles are public" on public.titles
  for select to anon, authenticated using (published or (select private.is_staff()));
create policy "staff add titles" on public.titles
  for insert to authenticated with check ((select private.is_staff()));
create policy "staff edit titles" on public.titles
  for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff remove titles" on public.titles
  for delete to authenticated using ((select private.is_staff()));

create policy "ratings are public" on public.ratings
  for select to anon, authenticated using (true);
create policy "members rate" on public.ratings
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members change their rating" on public.ratings
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "members remove their rating" on public.ratings
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "published posts are public" on public.posts
  for select to anon, authenticated using (published or (select private.is_staff()));
create policy "staff add posts" on public.posts
  for insert to authenticated with check ((select private.is_staff()));
create policy "staff edit posts" on public.posts
  for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff remove posts" on public.posts
  for delete to authenticated using ((select private.is_staff()));

create policy "comments are public" on public.comments
  for select to anon, authenticated using (true);
create policy "members comment" on public.comments
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members and staff remove comments" on public.comments
  for delete to authenticated
  using ((select auth.uid()) = user_id or (select private.is_staff()));

create policy "threads are public" on public.threads
  for select to anon, authenticated using (true);
create policy "members start threads" on public.threads
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members and staff remove threads" on public.threads
  for delete to authenticated
  using ((select auth.uid()) = user_id or (select private.is_staff()));

create policy "replies are public" on public.replies
  for select to anon, authenticated using (true);
create policy "members reply" on public.replies
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members and staff remove replies" on public.replies
  for delete to authenticated
  using ((select auth.uid()) = user_id or (select private.is_staff()));

create policy "campaigns are public" on public.campaigns
  for select to anon, authenticated using (true);
create policy "staff add campaigns" on public.campaigns
  for insert to authenticated with check ((select private.is_staff()));
create policy "staff edit campaigns" on public.campaigns
  for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff remove campaigns" on public.campaigns
  for delete to authenticated using ((select private.is_staff()));

create policy "published events are public" on public.events
  for select to anon, authenticated using (published or (select private.is_staff()));
create policy "staff add events" on public.events
  for insert to authenticated with check ((select private.is_staff()));
create policy "staff edit events" on public.events
  for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff remove events" on public.events
  for delete to authenticated using ((select private.is_staff()));

create policy "rsvps are public" on public.rsvps
  for select to anon, authenticated using (true);
create policy "members rsvp" on public.rsvps
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members cancel their rsvp" on public.rsvps
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "polls are public" on public.polls
  for select to anon, authenticated using (true);
create policy "staff add polls" on public.polls
  for insert to authenticated with check ((select private.is_staff()));
create policy "staff edit polls" on public.polls
  for update to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy "staff remove polls" on public.polls
  for delete to authenticated using ((select private.is_staff()));

create policy "votes are public" on public.poll_votes
  for select to anon, authenticated using (true);
create policy "members vote" on public.poll_votes
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members change their vote" on public.poll_votes
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "members remove their vote" on public.poll_votes
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "members report" on public.reports
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "staff read reports" on public.reports
  for select to authenticated using ((select private.is_staff()));
create policy "staff clear reports" on public.reports
  for delete to authenticated using ((select private.is_staff()));

commit;
