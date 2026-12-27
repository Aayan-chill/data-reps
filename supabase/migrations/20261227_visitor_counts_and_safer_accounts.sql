-- Visitor numbers: only totals per day. There is no row for a person, and no id, name or address in here.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.counts (
  day date not null,
  event text not null,
  value text not null default '',
  n bigint not null default 0,
  primary key (day, event, value)
);
alter table private.counts enable row level security;

-- a scrambled address for a few minutes, only to stop one computer from sending thousands of counts
create table private.track_hits (who text not null, minute timestamptz not null, n int not null default 1, primary key (who, minute));
alter table private.track_hits enable row level security;
create table private.salt (day date primary key, salt text not null);
alter table private.salt enable row level security;

-- who may read the numbers. The address is added by hand and is not in this repository
create table private.admins (email text primary key);
alter table private.admins enable row level security;

create function public.track(items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  head jsonb := coalesce(nullif(current_setting('request.headers', true), ''), '{}')::jsonb;
  today date := (now() at time zone 'Asia/Kolkata')::date;
  spice text; me text; calls int; many int; x jsonb; ev text; val text; num int; ok text; land text;
begin
  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) > 60 then return; end if;
  delete from private.salt where day < today;
  insert into private.salt values (today, pg_catalog.gen_random_uuid()::text) on conflict (day) do nothing;
  select salt into spice from private.salt where day = today;
  me := pg_catalog.encode(pg_catalog.sha256(pg_catalog.convert_to(spice || split_part(coalesce(head->>'cf-connecting-ip', head->>'x-forwarded-for', ''), ',', 1), 'UTF8')), 'hex');
  delete from private.track_hits where minute < now() - interval '10 minutes';
  insert into private.track_hits as h (who, minute) values (me, date_trunc('minute', now()))
    on conflict (who, minute) do update set n = h.n + 1 returning h.n into calls;
  if calls > 120 then return; end if;
  select count(*) into many from private.counts where day = today;
  land := upper(coalesce(head->>'cf-ipcountry', ''));

  for x in select e from jsonb_array_elements(items) e loop
    continue when jsonb_typeof(x) is distinct from 'array';
    ev := x->>0; val := coalesce(x->>1, '');
    num := case when (x->>2) ~ '^[0-9]{1,3}$' then least((x->>2)::int, 200) when x->2 is null then 1 else 0 end;
    ok := case ev
      when 'visitor' then '^$' when 'active' then '^$' when 'return' then '^$' when 'minutes' then '^$'
      when 'source' then '^[a-z0-9][a-z0-9._-]{0,39}$' when 'learner-from' then '^[a-z0-9][a-z0-9._-]{0,39}$'
      when 'device' then '^(phone|tablet|computer)$'
      when 'page' then '^[a-z]{2,10}$'
      when 'start' then '^[a-z]+-[a-z0-9-]{1,20}$' when 'finish' then '^[a-z]+-[a-z0-9-]{1,20}$'
      when 'right' then '^(sql|sheet|mc|tap|num|order|pivot)$' when 'wrong' then '^(sql|sheet|mc|tap|num|order|pivot)$'
      when 'miss' then '^[a-z]+-[a-z0-9-]{1,20}\.[0-9]{1,2}(@[a-z]{2})?$' when 'real' then '^[a-z]+\.[0-9]{1,2}$'
      when 'type' then '^(sqlite|postgres|mysql)$'
      when 'milestone' then '^(answered|lesson|lessons5|lessons10|days2|days3|days7|days14|days30|query|real|book-[a-z]{2,6})$'
      when 'login' then '^(google|name|new-google|new-name)$'
      when 'trouble' then '^(sqlite|postgres|mysql|script|google)$'
    end;
    continue when ok is null or val !~ ok or num < 1;
    -- a flood of made-up values can't fill the table
    continue when many > 3000 and not exists (select 1 from private.counts c where c.day = today and c.event = ev and c.value = val);
    insert into private.counts as c values (today, ev, val, num) on conflict (day, event, value) do update set n = c.n + excluded.n;
    if ev = 'visitor' and land ~ '^[A-Z]{2}$' and land <> 'XX' then
      insert into private.counts as c values (today, 'country', land, 1) on conflict (day, event, value) do update set n = c.n + 1;
    end if;
  end loop;
end $$;
revoke all on function public.track(jsonb) from public;
grant execute on function public.track(jsonb) to anon, authenticated;

-- true only for a Google account whose address Google has checked and which is on the list
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.identities i join private.admins a on lower(a.email) = lower(i.identity_data->>'email')
    where i.user_id = (select auth.uid()) and i.provider = 'google' and (i.identity_data->>'email_verified')::boolean
  )
$$;

create function private.numbers(since date) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'first', (select min(day) from private.counts),
    'totals', (select coalesce(jsonb_agg(jsonb_build_array(event, value, n) order by n desc), '[]') from (select event, value, sum(n) n from private.counts where day >= since group by event, value) t),
    'days', (select coalesce(jsonb_agg(jsonb_build_array(day, event, n) order by day), '[]') from (select day, event, sum(n) n from private.counts where day >= since and event in ('visitor', 'active', 'right', 'minutes', 'finish') group by day, event) d),
    'accounts', (select coalesce(jsonb_object_agg(p, n), '{}') from (select coalesce(raw_app_meta_data->>'provider', 'email') p, count(*) n from auth.users where created_at >= since group by 1) u)
  )
$$;

create function public.stats(since date default '2026-01-01') returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not private.is_admin() then return null; end if;
  return private.numbers(since);
end $$;
revoke all on function private.is_admin(), private.numbers(date) from public, anon, authenticated;
revoke all on function public.stats(date) from public, anon;
grant execute on function public.stats(date) to authenticated;

-- Password accounts can only be made by the account function, which limits how fast that goes and confirms them at once.
-- Anyone who calls the sign-up address directly leaves an unconfirmed account, and that is refused here.
create function private.only_confirmed_accounts() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users u where u.id = new.id and coalesce(u.raw_app_meta_data->>'provider', 'email') = 'email'
             and (u.email_confirmed_at is null or u.email !~ '^[a-z0-9_]{3,20}@data-reps\.invalid$')) then
    raise exception 'sign-up is not open here';
  end if;
  return null;
end $$;
revoke all on function private.only_confirmed_accounts() from public, anon, authenticated;
create constraint trigger only_confirmed_accounts after insert on auth.users
  deferrable initially deferred for each row execute function private.only_confirmed_accounts();
