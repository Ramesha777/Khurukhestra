"use client";

import { useMemo, useState } from "react";
import { TeamStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { BattlegroundBoard } from "@/lib/battleground/types";
import { fieldClass } from "@/lib/styles";
import type { Tournament } from "@/lib/types";

const pageSize = 6;

export function ParticipantsPanel({ tournament, board = null }: { tournament: Tournament; board?: BattlegroundBoard | null }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [groupId, setGroupId] = useState("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const stages = board?.ready ? board.stages.filter((stage) => stage.groups.length) : [];
  const groupOptions = stages.flatMap((stage) =>
    stage.groups.map((group) => ({
      id: group.id,
      label: stages.length > 1 ? `${stage.name} · ${group.name}` : group.name,
      teamIds: group.teamIds,
    })),
  );
  const selected = groupOptions.find((group) => group.id === groupId);
  const membership = useMemo(() => {
    const groups = new Map<string, string[]>();
    stages.forEach((stage) => {
      stage.groups.forEach((group) => {
        const label = stages.length > 1 ? `${stage.name} · ${group.name}` : group.name;
        group.teamIds.forEach((id) => {
          const current = groups.get(id) ?? [];
          current.push(label);
          groups.set(id, current);
        });
      });
    });
    return groups;
  }, [stages]);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const allowed = selected ? new Set(selected.teamIds) : null;
    return tournament.teams.filter((team) => {
      if (allowed && !allowed.has(team.id)) return false;
      if (!needle) return true;
      const groups = (membership.get(team.id) ?? []).join(" ");
      const roster = team.members?.flatMap((member) => [member.name, member.playerId]).join(" ") ?? "";
      return `${team.name} ${team.captain} ${team.country} ${groups} ${roster}`.toLowerCase().includes(needle);
    });
  }, [membership, query, selected, tournament.teams]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label className="text-sm text-zinc-300" htmlFor="team-search">
            {tournament.teamType === "solo" ? "Search players" : "Search teams"}
            <Input
              id="team-search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={tournament.teamType === "solo" ? "Player or game ID" : "Team, player, or game ID"}
              className={`${fieldClass} mt-2 sm:w-80`}
            />
          </label>
          {groupOptions.length ? (
            <Button
              type="button"
              variant={filtersOpen || selected ? "default" : "outline"}
              className="h-11"
              aria-expanded={filtersOpen}
              aria-controls="group-filter"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {selected ? `Filter: ${selected.label}` : "Filter"}
            </Button>
          ) : null}
        </div>
        <p className="text-sm text-zinc-400">
          {filtered.length} of {tournament.teamLimit} {tournament.teamType === "solo" ? "players" : "teams"} listed
        </p>
      </div>
      {filtersOpen && groupOptions.length ? (
        <div id="group-filter" className="flex flex-wrap gap-2" role="group" aria-label="Filter by group">
          <Button
            type="button"
            variant={groupId === "all" ? "default" : "outline"}
            className="h-9"
            aria-pressed={groupId === "all"}
            onClick={() => {
              setGroupId("all");
              setPage(1);
            }}
          >
            All teams
          </Button>
          {groupOptions.map((group) => (
            <Button
              key={group.id}
              type="button"
              variant={groupId === group.id ? "default" : "outline"}
              className="h-9"
              aria-pressed={groupId === group.id}
              onClick={() => {
                setGroupId(group.id);
                setPage(1);
              }}
            >
              {group.label}
            </Button>
          ))}
        </div>
      ) : null}
      <div className="overflow-x-auto rounded-2xl ring-1 ring-white/10">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-white/[0.04] text-xs tracking-wide text-zinc-400 uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">{tournament.teamType === "solo" ? "Player" : "Team"}</th>
              <th className="px-4 py-3 font-medium">Captain</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Country</th>
              {stages.length ? <th className="px-4 py-3 font-medium">Group</th> : null}
            </tr>
          </thead>
          <tbody>
            {visible.length ? (
              visible.map((team) => (
                <tr key={team.id} className="border-t border-white/10">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-lg bg-white/10 font-heading text-xs text-red-300">
                        {team.logoUrl ? <img src={team.logoUrl} alt="" className="size-full rounded-lg object-cover" /> : team.name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <span>
                        <span className="block font-medium text-white">{team.name}</span>
                        {team.members?.length ? (
                          <span className="mt-1 block max-w-sm text-xs leading-relaxed text-zinc-500">
                            {team.members.map((member) => `${member.name} · ${member.playerId}`).join("  /  ")}
                          </span>
                        ) : null}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{team.captain}</td>
                  <td className="px-4 py-3">
                    <TeamStatusBadge status={team.status} />
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{team.country}</td>
                  {stages.length ? <td className="px-4 py-3 text-zinc-300">{(membership.get(team.id) ?? []).join(", ") || "—"}</td> : null}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={stages.length ? 5 : 4} className="px-4 py-10 text-center text-zinc-400">
                  {selected ? "No teams in this group match that search." : "No teams match that search."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-500">
          Page {current} of {pages}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" className="h-9" disabled={current === 1} onClick={() => setPage((value) => value - 1)}>
            Previous
          </Button>
          <Button variant="outline" className="h-9" disabled={current === pages} onClick={() => setPage((value) => value + 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
