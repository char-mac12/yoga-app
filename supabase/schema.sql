-- Run this once in Supabase > SQL Editor.
-- One table holds every flow, routine, history entry and setting, as JSON,
-- and each row belongs to exactly one signed-in user.
create table if not exists public.docs (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('flows','routines','history','prefs')),
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, kind, id)
);

alter table public.docs enable row level security;

-- Let signed-in users use the table through the API (the policies below still limit them to their own rows).
grant select, insert, update, delete on public.docs to authenticated;

create policy "read own docs"   on public.docs for select to authenticated
  using (user_id = (select auth.uid()));
create policy "insert own docs" on public.docs for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "update own docs" on public.docs for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own docs" on public.docs for delete to authenticated
  using (user_id = (select auth.uid()));

-- Signed-out visitors (the anon role) get no policies, so they can read and write nothing.
