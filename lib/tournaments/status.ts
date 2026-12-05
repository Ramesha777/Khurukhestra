import { formatDate } from "@/lib/format";
import type { Tournament, TournamentStatus } from "@/lib/types";

const date = /^\d{4}-\d{2}-\d{2}$/;
const closingSoonDays = 3;

export function kathmanduToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(now);
}

function plusDays(iso: string, days: number) {
  const [year, month, day] = iso.split("-").map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return next.toISOString().slice(0, 10);
}

export function statusFromDates(
  tournament: Pick<Tournament, "registrationOpens" | "registrationDeadline" | "startDate" | "endDate" | "status">,
  today = kathmanduToday(),
): TournamentStatus {
  const { registrationOpens, registrationDeadline, startDate, endDate } = tournament;
  if (![registrationOpens, registrationDeadline, startDate, endDate, today].every((value) => date.test(value))) {
    return tournament.status;
  }
  if (today > endDate) return "completed";
  if (today >= startDate) return "ongoing";
  if (today > registrationDeadline || today < registrationOpens) return "registration-closed";
  if (registrationDeadline <= plusDays(today, closingSoonDays)) return "closing-soon";
  return "registration-open";
}

export function withRegistrationStatus<T extends Tournament>(tournament: T, today = kathmanduToday()): T {
  return { ...tournament, status: statusFromDates(tournament, today) };
}

export function registrationClosesLabel(
  tournament: Pick<Tournament, "registrationOpens" | "registrationDeadline">,
  today = kathmanduToday(),
) {
  if (today < tournament.registrationOpens) return `Opens ${formatDate(tournament.registrationOpens)}`;
  return `Closes ${formatDate(tournament.registrationDeadline)}`;
}

export function registrationPublicNote(
  tournament: Pick<Tournament, "status" | "registrationOpens" | "registrationDeadline">,
  today = kathmanduToday(),
) {
  const closes = formatDate(tournament.registrationDeadline);
  const opens = formatDate(tournament.registrationOpens);
  if (tournament.status === "completed") return "This tournament has finished.";
  if (tournament.status === "ongoing") return "Registration is closed. The event is underway.";
  if (today < tournament.registrationOpens) return `Registration opens ${opens}.`;
  if (tournament.status === "registration-closed") return `Registration closed ${closes}.`;
  return `Registration closes ${closes}.`;
}
