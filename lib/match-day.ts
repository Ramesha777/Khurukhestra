import type { BattlegroundBoard } from "@/lib/battleground/types";
import { kathmanduToday } from "@/lib/tournaments/status";
import type { Tournament } from "@/lib/types";

export type DeskMatch = {
  label: string;
  roomId: string;
  when: string;
};

export function liveMatches(tournament: Tournament, board: BattlegroundBoard | null, today = kathmanduToday()): DeskMatch[] {
  const scheduled = (tournament.groups ?? []).flatMap((group) =>
    group.matches
      .filter((match) => match.status === "live" || (match.date === today && match.status !== "completed"))
      .map((match) => ({
        label: `${group.name} · ${match.label}`,
        roomId: match.roomId ?? "",
        when: [match.time, match.status === "live" ? "Live" : "Today"].filter(Boolean).join(" · "),
      })),
  );
  const lobbies = (board?.ready ? board.stages : []).flatMap((stage) =>
    stage.groups.flatMap((group) =>
      group.matches
        .filter((match) => !match.posted && match.date === today)
        .map((match) => ({
          label: `${stage.name} · ${group.name} · Match ${match.matchNumber}`,
          roomId: match.roomId,
          when: [match.time, "Today"].filter(Boolean).join(" · "),
        })),
    ),
  );
  const seen = new Set<string>();
  return [...scheduled, ...lobbies]
    .filter((match) => {
      const key = `${match.label}|${match.roomId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 6);
}
