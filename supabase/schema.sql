-- DASA website: database, storage and security rules.
-- Paste this whole file into Supabase → SQL Editor → New query → Run. Safe to run again.

-- ---------- Admins ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Content tables ----------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  category text not null default 'music',
  date date not null,
  end_date date,
  start_time text not null default '18:00',
  end_time text,
  space text not null default 'Main Auditorium',
  short_description text not null default '',
  description text not null default '',
  poster_url text,
  registration_url text,
  organiser text,
  accessibility_notes text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  credit text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.hero_slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  label text not null default '',
  credit text,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);

-- Key/value settings: address, maps_url, phone, whatsapp, email, instagram, facebook, youtube, announcement
create table if not exists public.settings (
  key text primary key,
  value text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('main', 'event')),
  name text not null,
  phone text not null,
  email text not null,
  event_title text,
  data jsonb not null default '{}',
  status text not null default 'new' check (status in ('new', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

-- ---------- Row-level security ----------
alter table public.admins enable row level security;
alter table public.events enable row level security;
alter table public.gallery enable row level security;
alter table public.hero_slides enable row level security;
alter table public.settings enable row level security;
alter table public.enquiries enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

-- Public can read published content; only admins can change it.
drop policy if exists "public read events" on public.events;
create policy "public read events" on public.events for select using (published or public.is_admin());
drop policy if exists "admin write events" on public.events;
create policy "admin write events" on public.events for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read gallery" on public.gallery;
create policy "public read gallery" on public.gallery for select using (true);
drop policy if exists "admin write gallery" on public.gallery;
create policy "admin write gallery" on public.gallery for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read hero" on public.hero_slides;
create policy "public read hero" on public.hero_slides for select using (true);
drop policy if exists "admin write hero" on public.hero_slides;
create policy "admin write hero" on public.hero_slides for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "public read settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
drop policy if exists "admin write settings" on public.settings;
create policy "admin write settings" on public.settings for all using (public.is_admin()) with check (public.is_admin());

-- Anyone may send an enquiry; only admins may read or manage them.
drop policy if exists "public send enquiry" on public.enquiries;
create policy "public send enquiry" on public.enquiries for insert with check (status = 'new');
drop policy if exists "admin manage enquiries" on public.enquiries;
create policy "admin manage enquiries" on public.enquiries for all using (public.is_admin()) with check (public.is_admin());

-- ---------- Table permissions ----------
-- Newer Supabase projects don't grant table access automatically. These grants
-- open the tables to the site's roles; the row-level security rules above still
-- decide what each role may actually see or change.
grant usage on schema public to anon, authenticated;
grant select on public.events, public.gallery, public.hero_slides, public.settings to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, insert, update, delete on public.events, public.gallery, public.hero_slides, public.settings, public.enquiries to authenticated;
grant select on public.admins to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Photo storage ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists "public read media" on storage.objects;
create policy "public read media" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "admin upload media" on storage.objects;
create policy "admin upload media" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin update media" on storage.objects;
create policy "admin update media" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "admin delete media" on storage.objects;
create policy "admin delete media" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());

-- ---------- Make someone an admin ----------
-- 1. Supabase → Authentication → Users → Add user (email + password, auto-confirm).
-- 2. Run (with their email):
--    insert into public.admins (user_id) select id from auth.users where email = 'staff@example.com'
--    on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Added later: whose event it is (DASA's own programme, or an event by a hirer).
-- ---------------------------------------------------------------------------
alter table public.events
  add column if not exists presented_by text not null default 'dasa'
  check (presented_by in ('dasa', 'hirer'));
