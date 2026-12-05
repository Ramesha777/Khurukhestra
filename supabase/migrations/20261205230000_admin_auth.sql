-- Google OAuth administrator allow-list and role records.
-- Set ADMIN_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, APP_BASE_URL,
-- and SUPER_ADMIN_EMAILS in the application environment before enabling login.

create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  google_sub text unique,
  email text not null unique,
  display_name text not null default '',
  avatar_url text not null default '',
  role text not null default 'admin' check (role in ('admin', 'super_admin')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists admin_users_active_role_idx on public.admin_users (active, role);

alter table public.admin_users enable row level security;
grant select, insert, update, delete on public.admin_users to service_role;
