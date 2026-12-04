"use client";

import { useMemo, useState } from "react";
import { TeamStatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";
import type { Tournament } from "@/lib/types";

const pageSize = 6;

export function ParticipantsPanel({ tournament }: { tournament: Tournament }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tournament.teams.filter((team) => {
      if (!needle) return true;
      return `${team.name} ${team.captain} ${team.country}`.toLowerCase().includes(needle);
    });
  }, [query, tournament.teams]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="text-sm text-zinc-300" htmlFor="team-search">
          Search teams
          <Input
            id="team-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Team, captain, or country"
            className={`${fieldClass} mt-2 sm:w-80`}
          />
        </label>
        <p className="text-sm text-zinc-400">
          {filtered.length} of {tournament.teamLimit} slots listed
        </p>
      </div>
      <div className="overflow-x-auto rounded-2xl ring-1 ring-white/10">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-white/[0.04] text-xs tracking-wide text-zinc-400 uppercase">
            <tr>
              <th className="px-4 py-3 font-medium">Team</th>
              <th className="px-4 py-3 font-medium">Captain</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Country</th>
            </tr>
          </thead>
          <tbody>
            {visible.length ? (
              visible.map((team) => (
                <tr key={team.id} className="border-t border-white/10">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 place-items-center rounded-lg bg-white/10 font-heading text-xs text-red-300">
                        {team.name
                          .split(" ")
                          .slice(0, 2)
                          .map((part) => part[0])
                          .join("")}
                      </span>
                      <span className="font-medium text-white">{team.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{team.captain}</td>
                  <td className="px-4 py-3">
                    <TeamStatusBadge status={team.status} />
                  </td>
                  <td className="px-4 py-3 text-zinc-300">{team.country}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-zinc-400">
                  No teams match that search.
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
