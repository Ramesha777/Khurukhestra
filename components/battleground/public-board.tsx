"use client";

import { useState, type ReactNode } from "react";
import { Crosshair, Crown, Layers, Trophy, Users } from "lucide-react";
import { aggregateStandings, flattenMatches, playerKillTotals, rankScoreboard } from "@/lib/battleground/score";
import type { BattlegroundBoard } from "@/lib/battleground/types";
import { useBattlegroundLive } from "@/hooks/use-battleground-live";
import { cn } from "@/lib/utils";
import { LiveStreamCard } from "@/components/tournaments/live-stream-card";
import { MatchResultForm } from "@/components/battleground/match-result-form";

const filler = new Set(["team", "the", "esports", "gaming", "clan", "squad"]);
const tagTones = [
  "bg-orange-500 text-black",
  "bg-violet-500 text-white",
  "bg-red-500 text-white",
  "bg-pink-500 text-white",
  "bg-sky-500 text-white",
  "bg-emerald-500 text-black",
];

function teamTag(name: string) {
  const words = name.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const core = words.filter((word) => !filler.has(word.toLowerCase()));
  const use = core.length ? core : words;
  if (!use.length) return "TBD";
  if (use.length === 1) return use[0].slice(0, 3).toUpperCase();
  if (use.length === 2) return (use[0][0] + use[1].slice(0, 2)).toUpperCase();
  return use
    .slice(0, 3)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
}

function tagTone(name: string) {
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return tagTones[sum % tagTones.length];
}

function ordinal(position: number) {
  const tens = position % 100;
  if (tens >= 11 && tens <= 13) return `${position}th`;
  const last = position % 10;
  return `${position}${last === 1 ? "st" : last === 2 ? "nd" : last === 3 ? "rd" : "th"}`;
}

function matchCount(count: number) {
  return `${count} ${count === 1 ? "Match" : "Matches"}`;
}

export function PublicBoard({
  tournamentId,
  tournamentName = tournamentId,
  board,
  editable = false,
}: {
  tournamentId: string;
  tournamentName?: string;
  board: BattlegroundBoard;
  editable?: boolean;
}) {
  const live = useBattlegroundLive(tournamentId, board.ready);
  const firstPosted = board.matches.find((match) => match.results.length);
  const [stageId, setStageId] = useState("all");
  const [groupId, setGroupId] = useState(firstPosted?.groupId ?? "");
  const [matchId, setMatchId] = useState("");
  const [teamId, setTeamId] = useState<string | null>(null);

  const groups = board.stages.flatMap((stage) => stage.groups.map((group) => ({ ...group, stageId: stage.id, stageName: stage.name })));
  const visibleGroups = groups.filter((group) => stageId === "all" || group.stageId === stageId);
  const group = visibleGroups.find((item) => item.id === groupId) ?? visibleGroups[0];

  const stageMatches = board.matches.filter((match) => stageId === "all" || match.stageId === stageId);
  const groupMatches = board.matches.filter((match) => match.groupId === group?.id);
  const postedGroupMatches = groupMatches.filter((match) => match.results.length);
  const selected = groupMatches.find((match) => match.id === matchId) ?? postedGroupMatches[postedGroupMatches.length - 1] ?? groupMatches[0];

  const overall = aggregateStandings(flattenMatches(stageMatches));
  const mvp = playerKillTotals(editable || board.publishMvp ? board.matches : []);
  const groupStandings = aggregateStandings(flattenMatches(groupMatches));
  const scoreboard = selected ? rankScoreboard(selected.results) : [];
  const names = new Map(board.entrants.map((team) => [team.id, team.name]));
  const team = overall.find((row) => row.teamId === teamId);
  const pick = (id: string) => setTeamId((current) => (current === id ? null : id));
  const entryTeams = (group?.teamIds ?? []).map((id) => board.entrants.find((item) => item.id === id) ?? { id, name: names.get(id) ?? id, members: [] });
  const scoreEntry = editable && selected && entryTeams.length ? (
    <MatchResultForm
      key={selected.id}
      tournamentId={tournamentId}
      matchId={selected.id}
      teams={entryTeams}
      rules={board.rules}
      pointsPerKill={board.pointsPerKill}
      existing={selected.results.map((result) => ({ teamId: result.teamId, position: result.position, kills: result.kills }))}
      existingPlayers={selected.players}
    />
  ) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-heading text-2xl text-white">{editable ? "Standings" : "Live leaderboard"}</h3>
          <p className="mt-1 max-w-2xl text-sm text-zinc-400">Ranked by total points, then kills, then first-place finishes, then the latest match.</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <span className={cn("mb-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase", live ? "bg-emerald-500/15 text-emerald-300" : "bg-white/[0.06] text-zinc-400")}>
            <span className={cn("size-1.5 rounded-full", live ? "bg-emerald-400" : "bg-zinc-500")} />
            {live ? "Live" : "Connecting"}
          </span>
          {board.stages.length > 1 ? (
            <Picker label="Stage" value={stageId} onChange={(value) => { setStageId(value); setGroupId(""); setMatchId(""); }}>
              <option value="all">All stages</option>
              {board.stages.map((stage) => (
                <option key={stage.id} value={stage.id}>{stage.name}</option>
              ))}
            </Picker>
          ) : null}
          <Picker label="Group" value={group?.id ?? ""} onChange={(value) => { setGroupId(value); setMatchId(""); }}>
            {visibleGroups.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </Picker>
          <Picker label="Match" value={selected?.id ?? ""} onChange={setMatchId}>
            {groupMatches.map((match) => (
              <option key={match.id} value={match.id}>
                Match {match.matchNumber}{match.mapName ? ` · ${match.mapName}` : ""}
              </option>
            ))}
          </Picker>
        </div>
      </div>

      {selected?.liveStream ? (
        <div className="grid items-start gap-5 md:grid-cols-[7fr_3fr] lg:grid-cols-[3fr_2fr]">
          <LiveStreamCard stream={selected.liveStream} tournamentName={tournamentName} matchName={`${selected.groupName} • Match ${selected.matchNumber}`} />
          <div className="space-y-5">
            <Panel heading={editable ? "Enter scores" : "Live Leaderboard"} note="Current match" icon={<Crosshair className="size-4" aria-hidden />} title={`Match ${selected.matchNumber} · ${selected.groupName}`} tag={selected.mapName || "Battleground"}>
              {scoreEntry ?? <BoardTable rows={scoreboard} empty="Results have not been posted for this match." minWidth={320} columns={[
                { label: "#", cell: (row) => <RankBadge rank={row.rank} /> },
                { label: "Team", align: "left", cell: (row) => <span className="text-white">{row.teamName}</span> },
                { label: "Kills", cell: (row) => row.kills },
                { label: "Total", strong: true, cell: (row) => row.totalPoints },
              ]} />}
            </Panel>
            <Panel heading="Current Standings" icon={<Layers className="size-4" aria-hidden />} title={group ? group.name : "Standings"}>
              <BoardTable rows={groupStandings} empty="No posted matches in this group." minWidth={320} columns={[
                { label: "#", cell: (row) => <RankBadge rank={row.rank} /> },
                { label: "Team", align: "left", cell: (row) => <span className="text-white">{row.teamName}</span> },
                { label: "MP", cell: (row) => row.played },
                { label: "Points", strong: true, cell: (row) => row.totalPoints },
              ]} />
            </Panel>
            <Panel heading="Match Information" icon={<Crosshair className="size-4" aria-hidden />} title={`Match ${selected.matchNumber}`}>
              <dl className="grid grid-cols-2 gap-3 text-sm">
                <div><dt className="text-zinc-500">Tournament</dt><dd className="text-white">{tournamentId}</dd></div>
                <div><dt className="text-zinc-500">Stage</dt><dd className="text-white">{selected.stageName}</dd></div>
                <div><dt className="text-zinc-500">Group</dt><dd className="text-white">{selected.groupName}</dd></div>
                <div><dt className="text-zinc-500">Map</dt><dd className="text-white">{selected.mapName || "—"}</dd></div>
                <div><dt className="text-zinc-500">Date</dt><dd className="text-white">{selected.date || "—"}</dd></div>
                <div><dt className="text-zinc-500">Time</dt><dd className="text-white">{selected.time || "—"}</dd></div>
              </dl>
            </Panel>
          </div>
        </div>
      ) : (
      <div className="grid gap-5 lg:grid-cols-2">
        <div className={editable ? "lg:col-span-2" : undefined}>
        <Panel
          heading={editable ? "Enter scores" : "Match Scoreboard"}
          note="Single Match"
          icon={<Crosshair className="size-4" aria-hidden />}
          title={selected ? `Match ${selected.matchNumber} – ${selected.groupName}` : "No match yet"}
          tag={selected?.mapName || "Battleground"}
          pill={selected ? <StatusPill done={selected.results.length > 0} /> : null}
        >
          {scoreEntry ?? (
          <BoardTable
            rows={scoreboard}
            empty="Results have not been posted for this match."
            minWidth={430}
            columns={[
              { label: "#", cell: (row) => <RankBadge rank={row.rank} /> },
              { label: "Team", align: "left", cell: (row) => <TeamCell name={row.teamName} active={teamId === row.teamId} onSelect={() => pick(row.teamId)} /> },
              { label: "Position", cell: (row) => ordinal(row.position) },
              { label: "Placement Pts", cell: (row) => row.placementPoints },
              { label: "Kills", cell: (row) => row.kills },
              { label: "Kill Pts", cell: (row) => row.killPoints },
              { label: "Total", strong: true, cell: (row) => row.totalPoints },
            ]}
          />
          )}
        </Panel>
        </div>

        <Panel
          heading="Group Standings"
          note="Aggregated"
          icon={<Layers className="size-4" aria-hidden />}
          title={group ? `${group.name} – Standings` : "No group yet"}
          pill={<CountPill>{matchCount(postedGroupMatches.length)}</CountPill>}
        >
          <BoardTable
            rows={groupStandings}
            empty="No posted matches in this group."
            minWidth={420}
            columns={[
              { label: "#", cell: (row) => <RankBadge rank={row.rank} /> },
              { label: "Team", align: "left", cell: (row) => <TeamCell name={row.teamName} active={teamId === row.teamId} onSelect={() => pick(row.teamId)} /> },
              { label: "MP", cell: (row) => row.played },
              { label: "Place Pts", cell: (row) => row.placementPoints },
              { label: "Kills", cell: (row) => row.kills },
              { label: "Kill Pts", cell: (row) => row.killPoints },
              { label: "Total", strong: true, cell: (row) => row.totalPoints },
            ]}
          />
        </Panel>

        {editable ? (
        <Panel
          heading="Tournament Overall Standings"
          icon={<Trophy className="size-4" aria-hidden />}
          title="Overall Leaderboard"
          pill={<CountPill>{matchCount(stageMatches.filter((match) => match.results.length).length)}</CountPill>}
        >
          <BoardTable
            rows={overall}
            empty="No posted matches yet."
            minWidth={430}
            columns={[
              { label: "#", cell: (row) => <RankBadge rank={row.rank} /> },
              { label: "Team", align: "left", cell: (row) => <TeamCell name={row.teamName} active={teamId === row.teamId} onSelect={() => pick(row.teamId)} /> },
              { label: "MP", cell: (row) => row.played },
              { label: "Place Pts", cell: (row) => row.placementPoints },
              { label: "Kills", cell: (row) => row.kills },
              { label: "Wins", cell: (row) => row.wins },
              { label: "Total", strong: true, cell: (row) => row.totalPoints },
            ]}
          />
        </Panel>
        ) : null}
      </div>
      )}

      {mvp.length && (board.publishMvp || editable) ? (
        <Panel
          heading="MVP"
          note={board.publishMvp ? "Published" : "Admin"}
          icon={<Crown className="size-4" aria-hidden />}
          title="Player kills"
          pill={<CountPill>{board.publishMvp ? "On the public results" : "Hidden from players"}</CountPill>}
        >
          <BoardTable
            rows={mvp.map((row, index) => ({ ...row, rank: index + 1 }))}
            empty="No player kills have been entered."
            minWidth={420}
            columns={[
              { label: "#", cell: (row) => <RankBadge rank={row.rank} /> },
              { label: "Player", align: "left", cell: (row) => <span className="text-white">{row.playerName}{row.playerId ? <span className="ml-2 text-zinc-500">{row.playerId}</span> : null}</span> },
              { label: "Team", align: "left", cell: (row) => <span className="text-zinc-300">{row.teamName}</span> },
              { label: "Matches", cell: (row) => row.matches },
              { label: "Kills", strong: true, cell: (row) => row.kills },
            ]}
          />
        </Panel>
      ) : null}

      {team ? (
        <Panel heading="Team Statistics" icon={<Users className="size-4" aria-hidden />} title={team.teamName} pill={<CountPill>{matchCount(team.played)}</CountPill>}>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            <Stat label="Rank" value={`#${team.rank}`} />
            <Stat label="Total points" value={team.totalPoints} />
            <Stat label="Kills" value={team.kills} />
            <Stat label="Placement pts" value={team.placementPoints} />
            <Stat label="First places" value={team.wins} />
          </dl>
          <ul className="mt-3 space-y-1 text-[13px]">
            {team.matches.map((match) => (
              <li key={match.matchId} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 text-zinc-300">
                <span>{match.label}</span>
                <span className="tabular-nums">
                  {ordinal(match.position)} · {match.kills} kills · <span className="font-semibold text-white">{match.totalPoints} pts</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}

      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-400">
        <span className="mr-1 font-semibold tracking-[0.14em] text-orange-400 uppercase">Scoring</span>
        {board.rules.length ? (
          board.rules.map((rule) => (
            <span key={rule.position} className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 tabular-nums">
              {ordinal(rule.position)} · {rule.points}
            </span>
          ))
        ) : (
          <span>The placement table has not been saved for this tournament.</span>
        )}
        {board.pointsPerKill !== null ? (
          <span className="rounded-full border border-orange-500/40 bg-orange-500/10 px-2 py-0.5 tabular-nums text-orange-200">Kill · {board.pointsPerKill}</span>
        ) : null}
      </div>
    </div>
  );
}

function Panel({
  heading,
  note,
  icon,
  title,
  tag,
  pill,
  footer,
  children,
}: {
  heading: string;
  note?: string;
  icon: ReactNode;
  title: string;
  tag?: string;
  pill?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      <h4 className="mb-2 text-sm font-semibold text-orange-400">
        {heading}
        {note ? <span className="font-normal text-zinc-400"> ({note})</span> : null}
      </h4>
      <div className="rounded-xl border border-orange-500/30 bg-gradient-to-b from-[#1f1711] via-[#14100d] to-[#0c0a09] p-3 shadow-[0_0_32px_-20px_rgba(249,115,22,0.9)]">
        <header className="mb-2 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-7 shrink-0 place-items-center rounded-md bg-orange-500/15 text-orange-300 ring-1 ring-orange-500/40">{icon}</span>
            <p className="truncate font-heading text-lg text-white">{title}</p>
            {tag ? <span className="hidden shrink-0 text-[10px] tracking-[0.12em] text-zinc-500 uppercase sm:inline">({tag})</span> : null}
          </div>
          {pill}
        </header>
        {children}
        {footer ? <div className="mt-3">{footer}</div> : null}
      </div>
    </section>
  );
}

type Column<T> = {
  label: string;
  align?: "left" | "center";
  strong?: boolean;
  cell: (row: T) => ReactNode;
};

function BoardTable<T extends { teamId: string; rank: number }>({
  columns,
  rows,
  empty,
  minWidth,
  highlight = true,
}: {
  columns: Column<T>[];
  rows: T[];
  empty: string;
  minWidth: number;
  highlight?: boolean;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-y-1 text-[13px]" style={{ minWidth }}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.label} scope="col" className={cn("px-1.5 pb-0.5 text-[10px] font-medium whitespace-nowrap text-zinc-400", column.align === "left" ? "text-left" : "text-center")}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((row) => {
              const lead = highlight && row.rank === 1;
              return (
                <tr key={`${row.teamId}-${row.rank}`}>
                  {columns.map((column) => (
                    <td
                      key={column.label}
                      className={cn(
                        "border-y px-1.5 py-1.5 tabular-nums first:rounded-l-md first:border-l last:rounded-r-md last:border-r",
                        lead ? "border-amber-400/60 bg-amber-500/[0.14]" : "border-white/[0.06] bg-white/[0.03]",
                        column.align === "left" ? "text-left" : "text-center",
                        column.strong ? "text-sm font-semibold text-white" : "text-zinc-200",
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan={columns.length} className="rounded-md border border-dashed border-white/10 px-2 py-6 text-center text-xs text-zinc-500">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function RankBadge({ rank, crown = true }: { rank: number; crown?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center gap-0.5 rounded-[5px] px-1 text-xs font-semibold tabular-nums",
        rank === 1 && "bg-amber-400/20 text-amber-300 ring-1 ring-amber-400/60",
        rank === 2 && "bg-slate-400/15 text-slate-200 ring-1 ring-slate-300/30",
        rank === 3 && "bg-orange-900/50 text-orange-200 ring-1 ring-orange-700/60",
        rank > 3 && "text-zinc-400",
      )}
    >
      {rank === 1 && crown ? <Crown className="size-3" aria-hidden /> : null}
      {rank}
    </span>
  );
}

function LogoSlot({ name }: { name: string }) {
  return (
    <span className="inline-grid size-6 shrink-0 place-items-center rounded-md bg-black/50 text-[9px] font-bold text-zinc-500 ring-1 ring-white/15" aria-hidden>
      {teamTag(name)[0]}
    </span>
  );
}

function TagPill({ name }: { name: string }) {
  return <span className={cn("inline-block shrink-0 rounded-[4px] px-1.5 py-px text-[9px] font-bold tracking-wide", tagTone(name))}>{teamTag(name)}</span>;
}

function TeamCell({ name, active, onSelect }: { name: string; active: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} aria-pressed={active} className="flex min-w-0 items-center gap-2 text-left hover:text-orange-200">
      <LogoSlot name={name} />
      <TagPill name={name} />
      <span className={cn("font-medium whitespace-nowrap", active ? "text-orange-300" : "text-white")}>{name}</span>
    </button>
  );
}

function StatusPill({ done }: { done: boolean }) {
  return (
    <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.1em] uppercase", done ? "bg-emerald-600 text-white" : "border border-white/15 bg-white/[0.06] text-zinc-300")}>
      {done ? "Completed" : "Awaiting results"}
    </span>
  );
}

function CountPill({ children }: { children: ReactNode }) {
  return <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[10px] text-zinc-200">{children}</span>;
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-md border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5">
      <dt className="text-[10px] tracking-wide text-zinc-500 uppercase">{label}</dt>
      <dd className="font-heading text-lg text-white tabular-nums">{value}</dd>
    </div>
  );
}

function Picker({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="text-[10px] tracking-wide text-zinc-400 uppercase">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 block h-9 rounded-md border border-orange-500/30 bg-[#14100d] px-2.5 text-sm text-white normal-case">
        {children}
      </select>
    </label>
  );
}
