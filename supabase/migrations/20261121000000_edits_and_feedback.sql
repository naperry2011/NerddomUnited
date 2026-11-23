-- Nerddom United: editing your own words, and tester feedback.
-- Run once in the Supabase SQL Editor, after the owner and audit migration.
--
-- Adds:
--   editing   a member can change the text of their own feed post, reply or
--             comment afterwards. An "edited" time is stamped by the database.
--   feedback  a place for testers to say what is broken. Only admins read it.

begin;

-- Editing ---------------------------------------------------------------------------

alter table public.threads add column edited_at timestamptz;
alter table public.replies add column edited_at timestamptz;
alter table public.comments add column edited_at timestamptz;

-- Only the words can be changed from the site or the app. Who wrote a post,
-- when, in which channel and with which photo all stay fixed.
grant update (title, body) on public.threads to authenticated;
grant update (body) on public.replies to authenticated;
grant update (body) on public.comments to authenticated;

create policy "members edit their own posts" on public.threads
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "members edit their own replies" on public.replies
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "members edit their own comments" on public.comments
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- A suspended member cannot post, so they cannot edit either.
create policy "suspended members cannot edit posts" on public.threads
  as restrictive for update to authenticated
  using ((select private.can_post())) with check ((select private.can_post()));
create policy "suspended members cannot edit replies" on public.replies
  as restrictive for update to authenticated
  using ((select private.can_post())) with check ((select private.can_post()));
create policy "suspended members cannot edit comments" on public.comments
  as restrictive for update to authenticated
  using ((select private.can_post())) with check ((select private.can_post()));

-- Posts now have two kinds of change: admins pin them, authors edit them.
-- Row level security alone cannot keep those apart, because it checks the row
-- and not which column changed. Without this guard a member could pin their own
-- post, and an admin could rewrite someone else's words.
create function private.guard_thread_edit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Changes made from the SQL Editor are not a member's edit.
  if (select auth.uid()) is null then
    return new;
  end if;

  if new.pinned is distinct from old.pinned and not private.is_admin() then
    raise exception 'Only admins can pin posts';
  end if;

  if new.title is distinct from old.title or new.body is distinct from old.body then
    if (select auth.uid()) <> old.user_id then
      raise exception 'Only the author can edit a post';
    end if;
    new.edited_at := now();
  end if;

  return new;
end;
$$;

create trigger guard_thread_edit
  before update on public.threads
  for each row execute function private.guard_thread_edit();

create function private.stamp_edit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.body is distinct from old.body then
    new.edited_at := now();
  end if;
  return new;
end;
$$;

create trigger stamp_reply_edit
  before update on public.replies
  for each row execute function private.stamp_edit();
create trigger stamp_comment_edit
  before update on public.comments
  for each row execute function private.stamp_edit();

revoke all on function private.guard_thread_edit() from public, anon, authenticated;
revoke all on function private.stamp_edit() from public, anon, authenticated;

-- Feedback --------------------------------------------------------------------------

create table public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  source text not null check (source in ('web', 'app')),
  kind text not null default 'other' check (kind in ('bug', 'idea', 'other')),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  context text not null default '' check (char_length(context) <= 200),
  app_version text not null default '' check (char_length(app_version) <= 40),
  status text not null default 'open' check (status in ('open', 'done')),
  created_at timestamptz not null default now()
);

create index feedback_created_idx on public.feedback (created_at desc);

revoke all on public.feedback from anon, authenticated;
grant insert, select, delete on public.feedback to authenticated;
grant update (status) on public.feedback to authenticated;
alter table public.feedback enable row level security;

create policy "members send feedback" on public.feedback
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "admins read feedback" on public.feedback
  for select to authenticated using ((select private.is_admin()));
create policy "admins resolve feedback" on public.feedback
  for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admins clear feedback" on public.feedback
  for delete to authenticated using ((select private.is_admin()));

commit;
