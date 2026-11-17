-- Nerddom United: the admin command center.
-- Run once in the Supabase SQL Editor, after the onboarding migration.
--
-- Adds: admin-only insights and member list, role changes, suspensions,
-- account removal, pinned posts, announcements, and welcome-flow tracking.
-- Every admin power is checked here in the database, not only in the page.

begin;

create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public, anon, authenticated;
grant execute on function private.is_admin() to anon, authenticated;

-- Welcome flow tracking --------------------------------------------------------
-- How far a member got: 0 = saw the welcome, 4 = finished the last step.

alter table public.profiles
  add column welcome_step smallint not null default 0 check (welcome_step between 0 and 4);

update public.profiles set welcome_step = 4 where onboarded_at is not null;

grant update (welcome_step) on public.profiles to authenticated;

-- Suspensions ------------------------------------------------------------------
-- Kept out of profiles so only the member and admins can see one.

create table public.suspensions (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  ends_at timestamptz not null,
  reason text not null default '' check (char_length(reason) <= 300),
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create function private.can_post()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (
    select 1 from public.suspensions
    where user_id = (select auth.uid()) and ends_at > now()
  );
$$;

revoke all on function private.can_post() from public, anon, authenticated;
grant execute on function private.can_post() to authenticated;

revoke all on public.suspensions from anon, authenticated;
grant select, insert, update, delete on public.suspensions to authenticated;
alter table public.suspensions enable row level security;

create policy "members see their own suspension" on public.suspensions
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));
create policy "admins suspend" on public.suspensions
  for insert to authenticated with check ((select private.is_admin()));
create policy "admins change suspensions" on public.suspensions
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins lift suspensions" on public.suspensions
  for delete to authenticated using ((select private.is_admin()));

-- A suspended member can still read, rate and RSVP, but cannot post.
create policy "suspended members cannot post" on public.threads
  as restrictive for insert to authenticated with check ((select private.can_post()));
create policy "suspended members cannot reply" on public.replies
  as restrictive for insert to authenticated with check ((select private.can_post()));
create policy "suspended members cannot comment" on public.comments
  as restrictive for insert to authenticated with check ((select private.can_post()));

-- Pinned posts -------------------------------------------------------------------

alter table public.threads add column pinned boolean not null default false;
grant update (pinned) on public.threads to authenticated;

create policy "admins pin posts" on public.threads
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- Announcements ------------------------------------------------------------------

create table public.announcements (
  id bigint generated always as identity primary key,
  body text not null check (char_length(btrim(body)) between 1 and 200),
  link text check (link is null or link like '/%' or link like 'https://%'),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

revoke all on public.announcements from anon, authenticated;
grant select on public.announcements to anon, authenticated;
grant insert, update, delete on public.announcements to authenticated;
alter table public.announcements enable row level security;

create policy "announcements are public" on public.announcements
  for select to anon, authenticated using (active or (select private.is_admin()));
create policy "admins add announcements" on public.announcements
  for insert to authenticated with check ((select private.is_admin()));
create policy "admins edit announcements" on public.announcements
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins remove announcements" on public.announcements
  for delete to authenticated using ((select private.is_admin()));

-- Role changes and account removal ----------------------------------------------------

create function public.admin_set_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only';
  end if;
  if target = (select auth.uid()) then
    raise exception 'You cannot change your own role';
  end if;
  if new_role not in ('member', 'staff', 'admin') then
    raise exception 'Unknown role';
  end if;
  update public.profiles set role = new_role where id = target;
end;
$$;

-- Removes the account and, through cascades, everything it posted.
create function public.admin_remove_member(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only';
  end if;
  if target = (select auth.uid()) then
    raise exception 'You cannot remove your own account here';
  end if;
  if exists (select 1 from public.profiles where id = target and role = 'admin') then
    raise exception 'Change this admin to a member first';
  end if;
  delete from auth.users where id = target;
end;
$$;

-- The member list, with activity ----------------------------------------------------

create function public.admin_members()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select case when private.is_admin() then coalesce((
    select jsonb_agg(to_jsonb(m))
    from (
      select
        p.id,
        p.display_name as name,
        p.role,
        p.created_at,
        p.avatar_path,
        (p.onboarded_at is not null) as onboarded,
        (select count(*) from public.threads t where t.user_id = p.id) as posts,
        (select count(*) from public.replies r where r.user_id = p.id)
          + (select count(*) from public.comments c where c.user_id = p.id) as replies,
        (select count(*) from public.ratings r where r.user_id = p.id) as ratings,
        greatest(
          (select max(t.created_at) from public.threads t where t.user_id = p.id),
          (select max(r.created_at) from public.replies r where r.user_id = p.id),
          (select max(c.created_at) from public.comments c where c.user_id = p.id),
          (select max(r.updated_at) from public.ratings r where r.user_id = p.id)
        ) as last_active,
        (select s.ends_at from public.suspensions s where s.user_id = p.id and s.ends_at > now()) as suspended_until
      from public.profiles p
      order by p.created_at desc
      limit 1000
    ) m
  ), '[]'::jsonb) end;
$$;

-- Insights -----------------------------------------------------------------------

create function public.admin_stats()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with days as (
    select generate_series(
      (now() at time zone 'America/New_York')::date - 29,
      (now() at time zone 'America/New_York')::date,
      interval '1 day'
    )::date as day
  ),
  activity as (
    select user_id, created_at, 'post' as kind from public.threads
    union all select user_id, created_at, 'reply' from public.replies
    union all select user_id, created_at, 'reply' from public.comments
    union all select user_id, updated_at, 'rating' from public.ratings
    union all select user_id, created_at, 'gg' from public.thread_reactions
    union all select user_id, created_at, 'gg' from public.reply_reactions
    union all select user_id, created_at, 'other' from public.rsvps
    union all select user_id, created_at, 'other' from public.poll_votes
  ),
  dated as (
    select kind, (created_at at time zone 'America/New_York')::date as day from activity
  ),
  series as (
    select
      d.day,
      (select count(*) from public.profiles p
        where (p.created_at at time zone 'America/New_York')::date = d.day) as signups,
      (select count(*) from dated a where a.kind = 'post' and a.day = d.day) as posts,
      (select count(*) from dated a where a.kind = 'reply' and a.day = d.day) as replies,
      (select count(*) from dated a where a.kind = 'gg' and a.day = d.day) as ggs,
      (select count(*) from dated a where a.kind = 'rating' and a.day = d.day) as ratings
    from days d
  )
  select case when private.is_admin() then jsonb_build_object(
    'members_total', (select count(*) from public.profiles),
    'members_week', (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'members_prev_week', (
      select count(*) from public.profiles
      where created_at > now() - interval '14 days' and created_at <= now() - interval '7 days'
    ),
    'active_week', (select count(distinct user_id) from activity where created_at > now() - interval '7 days'),
    'active_prev_week', (
      select count(distinct user_id) from activity
      where created_at > now() - interval '14 days' and created_at <= now() - interval '7 days'
    ),
    'open_reports', (select count(*) from public.reports),
    'funnel', (
      select jsonb_build_array(
        count(*),
        count(*) filter (where welcome_step >= 1),
        count(*) filter (where welcome_step >= 2),
        count(*) filter (where welcome_step >= 3),
        count(*) filter (where welcome_step >= 4)
      )
      from public.profiles
    ),
    'series', (
      select jsonb_agg(to_jsonb(s) order by s.day) from series s
    ),
    'top_posts', (
      select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
      from (
        select
          t.id,
          left(coalesce(nullif(btrim(t.title), ''), nullif(btrim(t.body), ''), 'Photo'), 90) as text,
          p.display_name as author,
          (select count(*) from public.thread_reactions r where r.thread_id = t.id) as gg,
          (select count(*) from public.replies r where r.thread_id = t.id) as replies
        from public.threads t
        join public.profiles p on p.id = t.user_id
        where t.created_at > now() - interval '30 days'
        order by 4 desc, 5 desc, t.created_at desc
        limit 5
      ) x
    ),
    'top_titles', (
      select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
      from (
        select t.slug, t.name, count(*) as votes, round(avg(r.score), 1) as average
        from public.ratings r
        join public.titles t on t.slug = r.title_slug
        group by t.slug, t.name
        order by 3 desc, t.name
        limit 5
      ) x
    ),
    'events', (
      select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
      from (
        select
          e.slug,
          e.title,
          e.starts_at,
          (select count(*) from public.rsvps r where r.event_slug = e.slug) as going
        from public.events e
        where e.starts_at > now() - interval '30 days'
        order by e.starts_at
        limit 8
      ) x
    ),
    'poll', (
      select jsonb_build_object(
        'question', q.question,
        'options', to_jsonb(q.options),
        'votes', (
          select coalesce(jsonb_object_agg(z.option_index::text, z.votes), '{}'::jsonb)
          from (
            select v.option_index, count(*) as votes
            from public.poll_votes v
            where v.poll_id = q.id
            group by v.option_index
          ) z
        )
      )
      from (select * from public.polls where active order by created_at desc limit 1) q
    ),
    'top_members', (
      select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
      from (
        select p.id, p.display_name as name, count(*) as posts
        from activity a
        join public.profiles p on p.id = a.user_id
        where a.kind in ('post', 'reply') and a.created_at > now() - interval '30 days'
        group by p.id, p.display_name
        order by 3 desc, p.display_name
        limit 5
      ) x
    ),
    'quiet', (
      select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
      from (
        select p.id, p.display_name as name, max(a.created_at) as last_active
        from activity a
        join public.profiles p on p.id = a.user_id
        group by p.id, p.display_name
        having max(a.created_at) < now() - interval '14 days'
          and max(a.created_at) > now() - interval '90 days'
        order by 3 desc
        limit 8
      ) x
    )
  ) end;
$$;

revoke all on function public.admin_set_role(uuid, text) from public, anon;
revoke all on function public.admin_remove_member(uuid) from public, anon;
revoke all on function public.admin_members() from public, anon;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_set_role(uuid, text) to authenticated;
grant execute on function public.admin_remove_member(uuid) to authenticated;
grant execute on function public.admin_members() to authenticated;
grant execute on function public.admin_stats() to authenticated;

commit;
