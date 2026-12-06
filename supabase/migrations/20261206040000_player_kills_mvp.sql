-- Per-player kills for MVP totals, and a switch that publishes those totals.
-- Apply in the Supabase SQL Editor. Safe to run more than once.
-- Skips the work when the battleground tables are not there yet.

do $$
begin
  if to_regclass('public.battleground_matches') is not null
    and to_regclass('public.battleground_player_kills') is null then
    create table public.battleground_player_kills (
      id uuid primary key default gen_random_uuid(),
      tournament_id text not null references public.tournaments (slug) on delete cascade,
      match_id uuid not null references public.battleground_matches (id) on delete cascade,
      team_id text not null,
      member_index integer not null check (member_index >= 0),
      player_name text not null,
      player_game_id text not null default '',
      kills integer not null check (kills >= 0),
      unique (match_id, team_id, member_index)
    );
  end if;

  if to_regclass('public.battleground_player_kills') is not null then
    create index if not exists battleground_player_kills_tournament_idx
      on public.battleground_player_kills (tournament_id);
    alter table public.battleground_player_kills enable row level security;
    grant select, insert, update, delete on public.battleground_player_kills to service_role;
  end if;

  if to_regclass('public.battleground_settings') is not null then
    alter table public.battleground_settings
      add column if not exists publish_mvp boolean not null default false;
  end if;
end $$;
