-- Organiser ownership, helpers, and per-organiser payment details.
-- Paste this into the Supabase SQL Editor. The app cannot run it.

alter table public.tournaments
  add column if not exists owner_id uuid references public.admin_users(id);

create index if not exists tournaments_owner_id_idx on public.tournaments (owner_id);

create table if not exists public.organizer_members (
  organizer_id uuid not null references public.admin_users(id) on delete cascade,
  member_id uuid not null references public.admin_users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (organizer_id, member_id),
  constraint organizer_members_distinct check (organizer_id <> member_id)
);

create index if not exists organizer_members_member_idx on public.organizer_members (member_id);

alter table public.organizer_members enable row level security;
grant select, insert, update, delete on public.organizer_members to service_role;

do $$
declare
  constraint_name text;
begin
  for constraint_name in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace nsp on nsp.oid = rel.relnamespace
    where nsp.nspname = 'public'
      and rel.relname = 'admin_users'
      and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%role%'
  loop
    execute format('alter table public.admin_users drop constraint %I', constraint_name);
  end loop;
end $$;

alter table public.admin_users
  add constraint admin_users_role_check check (role in ('admin', 'super_admin', 'helper'));

create table if not exists public.organizer_payment_settings (
  organizer_id uuid primary key references public.admin_users(id) on delete cascade,
  methods jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.organizer_payment_settings enable row level security;
grant select, insert, update, delete on public.organizer_payment_settings to service_role;
