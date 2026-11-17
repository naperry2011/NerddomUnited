-- Nerddom United: onboarding.
-- Run once in the Supabase SQL Editor, after the social migration.
--
-- Adds: the worlds a member is into, and a marker for members who have been
-- through the welcome flow.

begin;

alter table public.profiles
  add column worlds text[] not null default '{}'
    check (worlds <@ array['gaming', 'anime', 'tabletop']::text[]),
  add column onboarded_at timestamptz;

grant update (worlds, onboarded_at) on public.profiles to authenticated;

create index profiles_created_idx on public.profiles (created_at desc);

commit;
