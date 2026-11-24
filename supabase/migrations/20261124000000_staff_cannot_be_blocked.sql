-- Nerddom United: staff cannot be blocked.
--
-- Blocking hides someone's posts and replies. Staff, admins and the owner post
-- things every member needs to see, so the database now refuses a block on
-- them, clears any that already exist, and clears blocks on a member the
-- moment they are promoted.
--
-- Safe to run more than once.

begin;

create or replace function private.is_team(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = target and role in ('staff', 'admin', 'owner')
  );
$$;

revoke all on function private.is_team(uuid) from public, anon;
grant execute on function private.is_team(uuid) to authenticated;

drop policy if exists "members block" on public.blocks;
create policy "members block" on public.blocks
  for insert to authenticated
  with check ((select auth.uid()) = user_id and not (select private.is_team(blocked_id)));

delete from public.blocks b
using public.profiles p
where p.id = b.blocked_id and p.role in ('staff', 'admin', 'owner');

create or replace function private.clear_blocks_on_promotion()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role in ('staff', 'admin', 'owner') then
    delete from public.blocks where blocked_id = new.id;
  end if;
  return new;
end;
$$;

revoke all on function private.clear_blocks_on_promotion() from public, anon, authenticated;

drop trigger if exists clear_blocks_on_promotion on public.profiles;
create trigger clear_blocks_on_promotion
  after update of role on public.profiles
  for each row when (old.role is distinct from new.role)
  execute function private.clear_blocks_on_promotion();

commit;
