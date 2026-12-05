import type { TournamentFormat, TournamentStatus, TeamStatus } from "@/lib/types";

export const statusLabel: Record<TournamentStatus, string> = {
  "registration-open": "Registration Open",
  "closing-soon": "Registration Closing Soon",
  "registration-closed": "Registration Closed",
  ongoing: "Ongoing",
  completed: "Completed",
};

export const statusTone: Record<TournamentStatus, string> = {
  "registration-open": "border-emerald-400/40 bg-emerald-500/20 text-emerald-200",
  "closing-soon": "border-orange-400/40 bg-orange-500/20 text-orange-200",
  "registration-closed": "border-white/15 bg-black/50 text-zinc-300",
  ongoing: "border-sky-400/40 bg-sky-500/20 text-sky-100",
  completed: "border-white/15 bg-white/10 text-zinc-200",
};

export const statusSolid: Record<TournamentStatus, string> = {
  "registration-open": "bg-emerald-800 text-white",
  "closing-soon": "bg-orange-800 text-white",
  "registration-closed": "bg-zinc-700 text-white",
  ongoing: "bg-blue-800 text-white",
  completed: "bg-violet-800 text-white",
};

export const teamStatusLabel: Record<TeamStatus, string> = {
  confirmed: "Confirmed",
  pending: "Pending",
  "checked-in": "Checked in",
  disqualified: "Disqualified",
};

export const teamStatusTone: Record<TeamStatus, string> = {
  confirmed: "border-emerald-400/40 bg-emerald-500/15 text-emerald-200",
  pending: "border-amber-300/40 bg-amber-300/10 text-amber-100",
  "checked-in": "border-sky-400/40 bg-sky-400/10 text-sky-100",
  disqualified: "border-rose-300/40 bg-rose-400/10 text-rose-100",
};

export const formatFilterLabel: Record<TournamentFormat, string> = {
  battleground: "Battleground",
  "battle-royale": "Battleground",
  bracket: "Bracket Elimination",
  league: "League",
  "round-robin": "Round Robin",
  swiss: "Swiss",
};

export const formatOptions: TournamentFormat[] = ["battleground", "bracket", "league", "round-robin", "swiss"];

export function isBattlegroundFormat(format: TournamentFormat) {
  return format === "battleground" || format === "battle-royale";
}

export function matchesFormatFilter(selected: TournamentFormat | "all", format: TournamentFormat) {
  if (selected === "all") return true;
  if (selected === "battleground") return isBattlegroundFormat(format);
  return selected === format;
}

export function canRegister(status: TournamentStatus) {
  return status === "registration-open" || status === "closing-soon";
}
