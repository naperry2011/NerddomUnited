-- Nerddom United: house rules.
--
-- The welcome now shows the community's ground rules and asks each new member
-- to agree. This records when they did. Posting is not blocked for members who
-- have not agreed: the welcome is what asks.

begin;

alter table public.profiles
  add column rules_agreed_at timestamptz;

-- Members may set it on their own row. The existing policy
-- "members rename themselves" already limits updates to that row.
grant update (rules_agreed_at) on public.profiles to authenticated;

commit;
