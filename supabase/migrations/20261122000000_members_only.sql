-- Nerddom United: members only.
--
-- Until now anyone could read everything, signed in or not. From here on,
-- what members write and who they are is visible only to signed-in members.
-- What staff publish (news, reviews, events, campaigns, polls, announcements)
-- stays readable, because the website builds those pages without a login and
-- hides them on screen instead.
--
-- Run this AFTER the website that goes with it is live.

begin;

-- Who is here ---------------------------------------------------------------------

drop policy "profiles are public" on public.profiles;
create policy "members see profiles" on public.profiles
  for select to authenticated using (true);

-- What members write and do ---------------------------------------------------------

drop policy "threads are public" on public.threads;
create policy "members see threads" on public.threads
  for select to authenticated using (true);

drop policy "replies are public" on public.replies;
create policy "members see replies" on public.replies
  for select to authenticated using (true);

drop policy "comments are public" on public.comments;
create policy "members see comments" on public.comments
  for select to authenticated using (true);

drop policy "ratings are public" on public.ratings;
create policy "members see ratings" on public.ratings
  for select to authenticated using (true);

drop policy "rsvps are public" on public.rsvps;
create policy "members see rsvps" on public.rsvps
  for select to authenticated using (true);

drop policy "votes are public" on public.poll_votes;
create policy "members see votes" on public.poll_votes
  for select to authenticated using (true);

drop policy "post reactions are public" on public.thread_reactions;
create policy "members see post reactions" on public.thread_reactions
  for select to authenticated using (true);

drop policy "reply reactions are public" on public.reply_reactions;
create policy "members see reply reactions" on public.reply_reactions
  for select to authenticated using (true);

-- Visitors lose the table privilege as well, so the lock does not rest on the
-- policies alone.
revoke select on
  public.profiles, public.threads, public.replies, public.comments, public.ratings,
  public.rsvps, public.poll_votes, public.thread_reactions, public.reply_reactions,
  public.poll_tallies, public.thread_reply_counts
from anon;

-- Two totals stay readable ------------------------------------------------------------
--
-- The website shows a community score per title and a count of who is going to
-- each event, and it reads both without a login. These two views now run with
-- their owner's rights, so they keep returning totals. They expose numbers
-- only: no names, no member ids, no individual scores.

alter view public.title_scores set (security_invoker = false);
alter view public.event_going set (security_invoker = false);

commit;
