-- سهيل v1 — schema aligned with data/places/suhail-places.json (V2). See docs/03-data-schema.md.
-- Google rule: we store google_place_id only. No Google name/address/rating/hours/photos columns.

create table if not exists public.cities (
  id text primary key check (id in ('jeddah','riyadh','makkah')),
  name_ar text not null
);
insert into public.cities (id, name_ar) values ('jeddah','جدة'),('riyadh','الرياض'),('makkah','مكة المكرمة')
on conflict (id) do nothing;

create table if not exists public.places (
  id text primary key,
  google_place_id text,
  city_id text not null references public.cities(id),
  actual_city_ar text not null,                        -- e.g. «الدرعية» grouped under riyadh
  category text not null check (category in ('restaurant','cafe','event','shopping','tourism')),
  name_ar text not null,
  name_en text,
  card_description_ar text not null,
  overview_ar text not null,
  official_website text,
  menu_url text,
  booking_url text,
  spend jsonb not null,          -- SpendView (V2 §6), already display-safe
  reviews jsonb not null,        -- ReviewView (V2 §5), archived observations excluded
  audience jsonb not null default '[]',
  qa jsonb not null default '[]',
  event jsonb,                   -- EventInfo; effective status is computed at read time
  photos jsonb not null default '[]',
  sources jsonb not null default '[]',
  amenities jsonb not null default '{}',
  status text not null default 'published' check (status in ('draft','published','retired')),
  updated_at timestamptz not null default now()
);
create index if not exists places_city_cat on public.places (city_id, category, status);

create table if not exists public.similarity_candidates (
  place_a text references public.places(id) on delete cascade,
  place_b text references public.places(id) on delete cascade,
  note_ar text not null,
  approved boolean not null default false,
  primary key (place_a, place_b)
);

-- Anonymous, server-written only.
create table if not exists public.price_confirmations (
  id bigserial primary key,
  place_id text not null references public.places(id) on delete cascade,
  amount_bucket smallint not null check (amount_bucket between 0 and 200),
  matched boolean not null,
  created_on date not null default current_date      -- day only: no time, no IP, no location
);

create table if not exists public.usage_events (
  id bigserial primary key,
  session_rand uuid not null,
  city_id text references public.cities(id),
  kind text not null check (kind in ('open','pick','go','continue','confirm')),
  sec_since_open int,
  created_on date not null default current_date
);

-- Aggregated, k-anonymous view (n ≥ 3).
create or replace view public.place_price_stats with (security_invoker = true) as
  select place_id,
         percentile_cont(0.25) within group (order by amount_bucket) as p25,
         percentile_cont(0.75) within group (order by amount_bucket) as p75,
         count(*) as n
  from public.price_confirmations group by place_id having count(*) >= 3;

-- RLS: public read of published data only; everything else denied to anon/authenticated.
alter table public.cities enable row level security;
alter table public.places enable row level security;
alter table public.similarity_candidates enable row level security;
alter table public.price_confirmations enable row level security;
alter table public.usage_events enable row level security;

create policy cities_read on public.cities for select to anon, authenticated using (true);
create policy places_read on public.places for select to anon, authenticated using (status = 'published');
create policy sim_read on public.similarity_candidates for select to anon, authenticated using (true);
-- price_confirmations / usage_events: no policies → denied; written with the secret key from the server.

revoke all on public.price_confirmations, public.usage_events from anon, authenticated;
revoke all on public.place_price_stats from anon, authenticated;
