-- Store the player roster submitted for each solo, duo, or squad entry.
-- Apply this migration in the Supabase SQL Editor before accepting registrations.

alter table public.registrations
  add column if not exists members jsonb not null default '[]'::jsonb;

alter table public.registrations
  drop constraint if exists registrations_members_array;

alter table public.registrations
  add constraint registrations_members_array
  check (jsonb_typeof(members) = 'array');
