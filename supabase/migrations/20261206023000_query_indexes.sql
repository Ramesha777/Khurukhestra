-- Indexes for the lookups the site already runs.
-- Primary keys and unique constraints already cover tournament slug,
-- admin email, and several battleground parent columns.
-- Apply in the Supabase SQL Editor. Safe to run more than once.
-- A missing table is skipped so this can be pasted before every feature migration.

do $$
begin
  if to_regclass('public.registrations') is not null then
    create index if not exists registrations_tournament_created_idx
      on public.registrations (tournament_slug, created_at);
    create index if not exists registrations_created_idx
      on public.registrations (created_at desc);
  end if;

  if to_regclass('public.battleground_groups') is not null then
    create index if not exists battleground_groups_tournament_idx
      on public.battleground_groups (tournament_id, sort_order);
  end if;

  if to_regclass('public.battleground_group_teams') is not null then
    create index if not exists battleground_group_teams_tournament_idx
      on public.battleground_group_teams (tournament_id);
  end if;

  if to_regclass('public.battleground_matches') is not null then
    create index if not exists battleground_matches_tournament_idx
      on public.battleground_matches (tournament_id, match_number);
  end if;

  if to_regclass('public.battleground_match_results') is not null then
    create index if not exists battleground_match_results_tournament_idx
      on public.battleground_match_results (tournament_id);
  end if;

  if to_regclass('public.live_streams') is not null then
    create index if not exists live_streams_tournament_idx
      on public.live_streams (tournament_id);
    create index if not exists live_streams_match_idx
      on public.live_streams (match_id);
  end if;
end $$;
