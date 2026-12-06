-- Records whether an organizer accepted or rejected a registration payment proof.
-- Apply in the Supabase SQL Editor. The app cannot run this itself.

alter table public.registrations
  add column if not exists fee_status text not null default 'unreviewed';

alter table public.registrations
  drop constraint if exists registrations_fee_status_check;

alter table public.registrations
  add constraint registrations_fee_status_check
  check (fee_status in ('unreviewed', 'accepted', 'rejected'));
