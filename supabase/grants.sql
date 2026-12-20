-- Run once in Supabase → SQL Editor if the site shows "permission denied".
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

