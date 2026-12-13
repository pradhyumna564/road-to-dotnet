-- road-to-dotnet: per-user progress storage.
-- Run this once in Supabase: Dashboard → SQL Editor → New query → paste → Run.

-- One row per user. The whole progress object (topics, problems, journal) lives in one JSON column,
-- in the same shape as data/progress.json.
create table if not exists public.user_progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb       not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row Level Security: without policies, nobody can read or write the table through the public API.
alter table public.user_progress enable row level security;

-- Each signed-in user can see, create and change only their own row.
drop policy if exists "Users read their own progress"   on public.user_progress;
drop policy if exists "Users insert their own progress" on public.user_progress;
drop policy if exists "Users update their own progress" on public.user_progress;
drop policy if exists "Users delete their own progress" on public.user_progress;

create policy "Users read their own progress"
  on public.user_progress for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users insert their own progress"
  on public.user_progress for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users update their own progress"
  on public.user_progress for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users delete their own progress"
  on public.user_progress for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Table privileges for the Data API. RLS above still limits each user to their own row;
-- signed-out visitors (anon) get no access at all.
grant select, insert, update, delete on public.user_progress to authenticated;
revoke all on public.user_progress from anon;
