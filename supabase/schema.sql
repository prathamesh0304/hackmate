-- Optional: run on a NEW Supabase project, not the original database.
-- Never store passwords or email addresses in this public profile table.
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null check (char_length(username) between 1 and 100)
);
create table public.mastery (
  userid uuid not null references public.users(id) on delete cascade,
  topickey text not null,
  score integer not null check (score between 0 and 100),
  primary key (userid, topickey)
);
alter table public.users enable row level security;
alter table public.mastery enable row level security;
-- The optional leaderboard reads codenames and completion progress only.
create policy "Signed-in readers" on public.users for select to authenticated using (true);
create policy "Own profile inserts" on public.users for insert to authenticated with check ((select auth.uid()) = id);
create policy "Own profile updates" on public.users for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Signed-in progress readers" on public.mastery for select to authenticated using (true);
create policy "Own progress inserts" on public.mastery for insert to authenticated with check ((select auth.uid()) = userid);
create policy "Own progress updates" on public.mastery for update to authenticated using ((select auth.uid()) = userid) with check ((select auth.uid()) = userid);
