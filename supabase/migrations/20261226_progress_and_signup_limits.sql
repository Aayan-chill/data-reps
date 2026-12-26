create table public.progress (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object' and octet_length(data::text) < 400000),
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on public.progress from anon, authenticated;
grant select, insert, update, delete on public.progress to authenticated;
create policy "read own" on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "add own" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "change own" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

-- used only by the account function, to slow down mass sign-ups; no one can reach it from the page
create table public.signup_hits (id bigint generated always as identity primary key, who text not null, at timestamptz not null default now());
create index on public.signup_hits (at);
alter table public.signup_hits enable row level security;
revoke all on public.signup_hits from anon, authenticated;
grant select, insert, delete on public.signup_hits to service_role;
create policy "nobody" on public.signup_hits for all to anon, authenticated using (false);
