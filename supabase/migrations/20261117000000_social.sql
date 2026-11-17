-- Nerddom United: the social layer.
-- Run once in the Supabase SQL Editor, after the first migration.
--
-- Adds: a photo on feed posts, GG reactions, richer member profiles,
-- blocking, and a storage bucket for photos and avatars.

begin;

-- Feed posts are the existing threads: the title becomes optional and a post
-- may carry one photo. A post needs words or a photo.
alter table public.threads alter column title drop not null;
alter table public.threads drop constraint threads_title_check;
alter table public.threads
  add constraint threads_title_check check (title is null or char_length(btrim(title)) between 3 and 120);
alter table public.threads drop constraint threads_body_check;
alter table public.threads add column image_path text;
alter table public.threads
  add constraint threads_body_check check (char_length(body) <= 5000);
alter table public.threads
  add constraint threads_content_check check (char_length(btrim(body)) > 0 or image_path is not null);
-- A photo path must sit in the author's own folder.
alter table public.threads
  add constraint threads_image_check check (image_path is null or image_path like user_id::text || '/%');

create index threads_user_idx on public.threads (user_id, created_at desc);

-- Profiles ------------------------------------------------------------------

alter table public.profiles
  add column bio text not null default '' check (char_length(bio) <= 300),
  add column favorites text not null default '' check (char_length(favorites) <= 200),
  add column avatar_path text check (avatar_path is null or avatar_path like id::text || '/%');

grant update (bio, favorites, avatar_path) on public.profiles to authenticated;

-- Reactions -------------------------------------------------------------------

create table public.thread_reactions (
  thread_id bigint not null references public.threads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (thread_id, user_id)
);

create table public.reply_reactions (
  reply_id bigint not null references public.replies (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reply_id, user_id)
);

-- Blocking --------------------------------------------------------------------

create table public.blocks (
  user_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked_id),
  check (user_id <> blocked_id)
);

-- One open report per member per item, so a queue cannot be flooded.
create unique index reports_once_idx on public.reports (user_id, target_type, target_id);

-- Privileges and row level security -----------------------------------------------

revoke all on public.thread_reactions, public.reply_reactions, public.blocks from anon, authenticated;

grant select on public.thread_reactions, public.reply_reactions to anon, authenticated;
grant insert, delete on public.thread_reactions, public.reply_reactions to authenticated;
grant select, insert, delete on public.blocks to authenticated;

alter table public.thread_reactions enable row level security;
alter table public.reply_reactions enable row level security;
alter table public.blocks enable row level security;

create policy "post reactions are public" on public.thread_reactions
  for select to anon, authenticated using (true);
create policy "members react to posts" on public.thread_reactions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members take back post reactions" on public.thread_reactions
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "reply reactions are public" on public.reply_reactions
  for select to anon, authenticated using (true);
create policy "members react to replies" on public.reply_reactions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members take back reply reactions" on public.reply_reactions
  for delete to authenticated using ((select auth.uid()) = user_id);

create policy "members see their own blocks" on public.blocks
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "members block" on public.blocks
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "members unblock" on public.blocks
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Photos and avatars ------------------------------------------------------------
-- One public bucket. Each member can only write inside a folder named after
-- their own account id. Images only, 5 MB at most (the site shrinks photos
-- before upload, so real files are far smaller).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "members upload to their own folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Public links work without this. It lets a member's own session find a file
-- in order to delete it.
create policy "members see their own files" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "members delete their own files" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;
