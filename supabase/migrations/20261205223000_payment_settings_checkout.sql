-- Payment configuration, registration payment proof, and team logo storage.
-- Apply in the Supabase SQL Editor before using payment settings or checkout uploads.

create table if not exists public.payment_settings (
  id boolean primary key default true check (id),
  methods jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.payment_settings enable row level security;
grant select, insert, update, delete on public.payment_settings to service_role;

alter table public.registrations
  add column if not exists members jsonb not null default '[]'::jsonb,
  add column if not exists payment_method text,
  add column if not exists team_logo_url text,
  add column if not exists payment_screenshot_key text;

alter table public.registrations
  drop constraint if exists registrations_members_array;

alter table public.registrations
  add constraint registrations_members_array
  check (jsonb_typeof(members) = 'array');

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'registration-proofs',
  'registration-proofs',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
