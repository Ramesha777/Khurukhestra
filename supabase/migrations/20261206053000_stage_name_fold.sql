-- Reject a second stage or group whose name matches after extra spaces are collapsed.
-- Safe to run again. Run this in the Supabase SQL Editor. The app cannot run it.

create unique index if not exists battleground_stages_name_folded
  on public.battleground_stages (tournament_id, lower(btrim(regexp_replace(name, '\s+', ' ', 'g'))));

create unique index if not exists battleground_groups_name_folded
  on public.battleground_groups (stage_id, lower(btrim(regexp_replace(name, '\s+', ' ', 'g'))));
