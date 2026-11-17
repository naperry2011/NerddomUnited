-- Nerddom United: owner role, audit log, and a single gate for admin powers.
-- Run once in the Supabase SQL Editor, after the admin migration.
--
-- Adds:
--   owner     one account above admin. Only the owner grants or removes admin.
--   audit log every admin action is recorded by the database. Only the owner reads it.
--   gate      private.admin_gate() is checked by every admin power. Today it
--             always passes. Two step verification is switched on later by
--             changing that one function.

begin;

-- Roles ----------------------------------------------------------------------------

alter table public.profiles drop constraint profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('member', 'staff', 'admin', 'owner'));

-- The first admin becomes the owner. There can only ever be one.
update public.profiles
set role = 'owner'
where id = (select id from public.profiles where role = 'admin' order by created_at limit 1)
  and not exists (select 1 from public.profiles where role = 'owner');

create unique index profiles_one_owner_idx on public.profiles ((true)) where role = 'owner';

create function private.admin_gate()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- For two step verification, replace "true" with:
  --   coalesce((select auth.jwt() ->> 'aal'), 'aal1') = 'aal2'
  select true;
$$;

create or replace function private.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('staff', 'admin', 'owner')
  );
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.admin_gate() and exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('admin', 'owner')
  );
$$;

create function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.admin_gate() and exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'owner'
  );
$$;

revoke all on function private.admin_gate() from public, anon, authenticated;
revoke all on function private.is_owner() from public, anon, authenticated;
grant execute on function private.admin_gate() to anon, authenticated;
grant execute on function private.is_owner() to anon, authenticated;

-- Audit log --------------------------------------------------------------------------
-- Rows are written only by the database itself. Nobody can insert, change or
-- delete them from the site, and only the owner can read them.

create table public.admin_audit (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles (id) on delete set null,
  actor_name text not null,
  action text not null,
  subject text not null default '',
  detail text not null default '',
  created_at timestamptz not null default now()
);

create index admin_audit_created_idx on public.admin_audit (created_at desc);

revoke all on public.admin_audit from anon, authenticated;
grant select on public.admin_audit to authenticated;
alter table public.admin_audit enable row level security;

create policy "the owner reads the audit log" on public.admin_audit
  for select to authenticated using ((select private.is_owner()));

create function private.record(action text, subject text, detail text default '')
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.admin_audit (actor, actor_name, action, subject, detail)
  values (
    (select auth.uid()),
    coalesce((select display_name from public.profiles where id = (select auth.uid())), 'Unknown'),
    action,
    left(coalesce(subject, ''), 200),
    left(coalesce(detail, ''), 400)
  );
$$;

revoke all on function private.record(text, text, text) from public, anon, authenticated;

create function private.name_of(member uuid)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select display_name from public.profiles where id = member), 'a removed member');
$$;

revoke all on function private.name_of(uuid) from public, anon, authenticated;

-- Role changes: the owner decides who is an admin ----------------------------------------

create or replace function public.admin_set_role(target uuid, new_role text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_role text;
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

  select role into old_role from public.profiles where id = target;
  if old_role is null then
    raise exception 'No such member';
  end if;
  if old_role = 'owner' then
    raise exception 'The owner''s role cannot be changed';
  end if;
  if (new_role = 'admin' or old_role = 'admin') and not private.is_owner() then
    raise exception 'Only the owner can grant or remove admin';
  end if;
  if old_role = new_role then
    return;
  end if;

  update public.profiles set role = new_role where id = target;
  perform private.record('Changed a role', private.name_of(target), old_role || ' to ' || new_role);
end;
$$;

create or replace function public.admin_remove_member(target uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  who text;
begin
  if not private.is_admin() then
    raise exception 'Admins only';
  end if;
  if target = (select auth.uid()) then
    raise exception 'You cannot remove your own account here';
  end if;
  if exists (select 1 from public.profiles where id = target and role in ('admin', 'owner')) then
    raise exception 'Change this admin to a member first';
  end if;

  who := private.name_of(target);
  delete from auth.users where id = target;
  perform private.record('Removed an account', who);
end;
$$;

-- Suspensions: never an admin or the owner --------------------------------------------------

drop policy "admins suspend" on public.suspensions;
drop policy "admins change suspensions" on public.suspensions;

create policy "admins suspend" on public.suspensions
  for insert to authenticated
  with check (
    (select private.is_admin())
    and not exists (select 1 from public.profiles p where p.id = user_id and p.role in ('admin', 'owner'))
  );
create policy "admins change suspensions" on public.suspensions
  for update to authenticated
  using ((select private.is_admin()))
  with check (
    (select private.is_admin())
    and not exists (select 1 from public.profiles p where p.id = user_id and p.role in ('admin', 'owner'))
  );

-- What gets recorded ---------------------------------------------------------------------

create function private.audit_suspension()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if pg_trigger_depth() = 1 then
      perform private.record('Lifted a suspension', private.name_of(old.user_id));
    end if;
    return old;
  end if;
  perform private.record(
    'Suspended a member',
    private.name_of(new.user_id),
    'Until ' || to_char(new.ends_at at time zone 'America/New_York', 'Mon DD, YYYY')
      || case when new.reason <> '' then '. ' || new.reason else '' end
  );
  return new;
end;
$$;

create trigger audit_suspension
  after insert or update or delete on public.suspensions
  for each row execute function private.audit_suspension();

create function private.audit_announcement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.record('Deleted an announcement', old.body);
    return old;
  elsif tg_op = 'INSERT' then
    perform private.record('Posted an announcement', new.body);
  elsif old.active is distinct from new.active then
    perform private.record(
      case when new.active then 'Switched an announcement on' else 'Switched an announcement off' end,
      new.body
    );
  end if;
  return new;
end;
$$;

create trigger audit_announcement
  after insert or update or delete on public.announcements
  for each row execute function private.audit_announcement();

create function private.audit_pin()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.record(
    case when new.pinned then 'Pinned a post' else 'Unpinned a post' end,
    'By ' || private.name_of(new.user_id),
    coalesce(nullif(btrim(new.title), ''), nullif(btrim(new.body), ''), 'Photo')
  );
  return new;
end;
$$;

create trigger audit_pin
  after update of pinned on public.threads
  for each row when (old.pinned is distinct from new.pinned)
  execute function private.audit_pin();

-- Staff or admins removing someone else's words. Members deleting their own
-- posts, and cleanup when an account is removed, are not recorded.
create function private.audit_removal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Depth 1 means a direct removal, not rows swept up by another removal.
  if pg_trigger_depth() = 1 and (select auth.uid()) is not null and (select auth.uid()) <> old.user_id then
    perform private.record(tg_argv[0], 'By ' || private.name_of(old.user_id), old.body);
  end if;
  return old;
end;
$$;

create trigger audit_thread_removal
  after delete on public.threads
  for each row execute function private.audit_removal('Removed a feed post');
create trigger audit_reply_removal
  after delete on public.replies
  for each row execute function private.audit_removal('Removed a reply');
create trigger audit_comment_removal
  after delete on public.comments
  for each row execute function private.audit_removal('Removed a comment');

revoke all on function private.audit_suspension() from public, anon, authenticated;
revoke all on function private.audit_announcement() from public, anon, authenticated;
revoke all on function private.audit_pin() from public, anon, authenticated;
revoke all on function private.audit_removal() from public, anon, authenticated;

commit;
