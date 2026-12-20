"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { deleteMatchAction } from "@/app/admin/battleground/actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { MatchResultForm } from "@/components/battleground/match-result-form";
import type { Entrant, PlayerKillView, ScoringRule } from "@/lib/battleground/types";
import { cn } from "@/lib/utils";

export function GroupMatchEntry({
  tournamentId,
  groupName,
  teams,
  rules,
  pointsPerKill,
  matches,
}: {
  tournamentId: string;
  groupName: string;
  teams: Entrant[];
  rules: ScoringRule[];
  pointsPerKill: number | null;
  matches: {
    id: string;
    matchNumber: number;
    mapName: string;
    date: string;
    time: string;
    posted: boolean;
    results: { teamId: string; position: number; kills: number }[];
    players: PlayerKillView[];
  }[];
}) {
  const pathname = usePathname();
  const [matchId, setMatchId] = useState(matches.find((match) => !match.posted)?.id ?? matches[0]?.id ?? "");
  const match = matches.find((item) => item.id === matchId) ?? matches[0];
  if (!match || teams.length < 2) return null;

  return (
    <div className="mt-4 space-y-3 border-t border-white/10 pt-3">
      <h4 className="text-sm font-medium text-white">Enter scores for {groupName}</h4>
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label={`${groupName} matches`}>
        {matches.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === match.id}
            onClick={() => setMatchId(item.id)}
            className={cn("btn", item.id === match.id && "btn-primary")}
          >
            Match {item.matchNumber}
            {item.mapName ? ` · ${item.mapName}` : ""}
            {item.date ? ` · ${item.date}` : ""}
            {item.posted ? " · posted" : ""}
          </button>
        ))}
        <Link className="text-sm text-zinc-400 underline" href={`/admin/tournaments/${tournamentId}/battleground/matches/${match.id}`}>Room and stream</Link>
        <ConfirmSubmit action={deleteMatchAction} label="Delete" title="Delete this match?" confirm="This match and its results will be removed." fields={{ tournamentId, matchId: match.id, returnTo: pathname }} />
      </div>
      <MatchResultForm
        key={match.id}
        tournamentId={tournamentId}
        matchId={match.id}
        teams={teams}
        rules={rules}
        pointsPerKill={pointsPerKill}
        existing={match.results}
        existingPlayers={match.players}
      />
    </div>
  );
}
