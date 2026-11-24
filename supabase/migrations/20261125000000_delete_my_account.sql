-- Nerddom United: members can delete their own account.
--
-- One function, callable only by a signed-in member, that removes the caller's
-- own login. Their profile and everything they posted go with it, the same way
-- as when an admin removes an account. It leaves one line in the audit log so
-- the owner can see that it happened.
--
-- The owner cannot delete themselves here: the community would be left with
-- nobody able to run it.
--
-- Safe to run more than once.

begin;

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'Not signed in';
  end if;
  if exists (select 1 from public.profiles where id = me and role = 'owner') then
    raise exception 'The owner account cannot be deleted here';
  end if;

  perform private.record('Deleted their own account', private.name_of(me));
  delete from auth.users where id = me;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

commit;
