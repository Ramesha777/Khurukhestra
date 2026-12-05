import { games } from "@/lib/data/games";
import { createSupabase } from "@/lib/supabase/server";
import { listTournaments } from "@/lib/tournaments/store";
import type { TeamStatus, TournamentStatus } from "@/lib/types";

export type RegistrationRecord = {
  id: string;
  mark: string;
  teamName: string;
  captain: string;
  email: string;
  phone: string;
  tournament: string;
  tournamentSlug: string;
  registrationDeadline: string;
  registrationStatus: TournamentStatus;
  approved: boolean;
  game: string;
  gameName: string;
  submitted: string;
  teamStatus: TeamStatus;
  transactionId: string;
};

export type RegistrationGameCard = {
  id: string;
  name: string;
  short: string;
  accent: string;
  count: number;
  tournaments: { title: string; deadline: string; status: TournamentStatus }[];
};

function mark(name: string) {
  const letters = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
  return letters || "TM";
}

const submitted = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kathmandu",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function columnMissing(error: { code?: string; message?: string }) {
  return error.code === "42703" || /column .* does not exist/i.test(error.message ?? "");
}

export async function listRegistrations(): Promise<RegistrationRecord[]> {
  const supabase = createSupabase();
  const withTransaction = await supabase
    .from("registrations")
    .select("id, tournament_slug, team_name, captain, email, phone, transaction_id, created_at")
    .order("created_at", { ascending: false });
  const fallback = withTransaction.error && columnMissing(withTransaction.error)
    ? await supabase
        .from("registrations")
        .select("id, tournament_slug, team_name, captain, email, phone, created_at")
        .order("created_at", { ascending: false })
    : null;
  const data = fallback ? fallback.data : withTransaction.data;
  const error = fallback ? fallback.error : withTransaction.error;

  if (error) throw new Error(error.message);

  const events = new Map((await listTournaments()).map((tournament) => [tournament.slug, tournament]));

  return (data ?? []).map((row) => {
    const tournament = events.get(row.tournament_slug);
    const game = games.find((item) => item.id === tournament?.game);
    const team = tournament?.teams.find((item) => item.id === `reg-${row.id}`);
    return {
      id: row.id,
      mark: mark(row.team_name),
      teamName: row.team_name,
      captain: row.captain,
      email: row.email,
      phone: row.phone,
      tournament: tournament?.title ?? row.tournament_slug,
      tournamentSlug: tournament ? tournament.slug : "",
      registrationDeadline: tournament?.registrationDeadline ?? "",
      registrationStatus: tournament?.status ?? "registration-closed",
      approved: Boolean(team),
      game: game?.id ?? "other",
      gameName: game?.name ?? "Other",
      submitted: submitted.format(new Date(row.created_at)),
      teamStatus: team?.status ?? "pending",
      transactionId: "transaction_id" in row && typeof row.transaction_id === "string" ? row.transaction_id : "",
    };
  });
}

export type TournamentRegistration = {
  id: string;
  teamName: string;
  captain: string;
  email: string;
  phone: string;
  submitted: string;
};

export async function listTournamentRegistrations(slug: string): Promise<TournamentRegistration[]> {
  const { data, error } = await createSupabase()
    .from("registrations")
    .select("id, team_name, captain, email, phone, created_at")
    .eq("tournament_slug", slug)
    .order("created_at", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: String(row.id),
    teamName: row.team_name,
    captain: row.captain,
    email: row.email,
    phone: row.phone,
    submitted: submitted.format(new Date(row.created_at)),
  }));
}

export function registrationGameCards(rows: RegistrationRecord[]): RegistrationGameCard[] {
  const cards = new Map<string, RegistrationGameCard>();

  for (const row of rows) {
    const current = cards.get(row.game);
    if (current) {
      current.count += 1;
      if (!current.tournaments.some((event) => event.title === row.tournament)) {
        current.tournaments.push({ title: row.tournament, deadline: row.registrationDeadline, status: row.registrationStatus });
      }
      continue;
    }
    const game = games.find((item) => item.id === row.game);
    cards.set(row.game, {
      id: row.game,
      name: game?.name ?? row.gameName,
      short: game?.short ?? "REG",
      accent: game?.accent ?? "#dc2626",
      count: 1,
      tournaments: [{ title: row.tournament, deadline: row.registrationDeadline, status: row.registrationStatus }],
    });
  }

  return [...cards.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
