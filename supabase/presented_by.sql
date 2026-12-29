-- Run once in Supabase > SQL Editor.
-- Marks each event as DASA's own programme or an event by a hirer.
-- Existing events become DASA programmes; change them in the admin page if needed.
alter table public.events
  add column if not exists presented_by text not null default 'dasa'
  check (presented_by in ('dasa', 'hirer'));
