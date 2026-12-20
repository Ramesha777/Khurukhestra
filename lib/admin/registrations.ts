import { getGame } from "@/lib/data/games";
import { createSupabase } from "@/lib/supabase/server";
import { registrationMembers } from "@/lib/forms";
import { paymentMethodIds, type PaymentMethodId } from "@/lib/payment-settings";
import { listTournaments } from "@/lib/tournaments/store";
import type { TeamStatus, TournamentMember, TournamentStatus, TournamentTeamType } from "@/lib/types";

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
  members: TournamentMember[];
  teamType: TournamentTeamType;
  paymentMethod: PaymentMethodId | "";
  teamLogoUrl: string;
  paymentScreenshotUrl: string;
  feeAmount: number;
  feeStatus: "unreviewed" | "accepted" | "rejected";
  bannerUrl: string;
};

export type RegistrationGameCard = {
  id: string;
  name: string;
  short: string;
  accent: string;
  count: number;
  bannerUrl: string;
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

export async function listRegistrations(options: { includeProofs?: boolean; slugs?: string[] } = {}): Promise<RegistrationRecord[]> {
  if (options.slugs && options.slugs.length === 0) return [];
  const supabase = createSupabase();
  let query = supabase.from("registrations").select("*").order("created_at", { ascending: false });
  if (options.slugs) query = query.in("tournament_slug", options.slugs);
  const { data, error } = await query;
  if (error) throw new Error(error.message);

  const rows = data ?? [];
  const proofKeys = rows.flatMap((row) => typeof row.payment_screenshot_key === "string" ? [row.payment_screenshot_key] : []);
  const signed = options.includeProofs !== false && proofKeys.length
    ? await supabase.storage.from("registration-proofs").createSignedUrls(proofKeys, 3600)
    : null;
  const proofUrls = new Map((signed?.data ?? []).flatMap((item) => item.signedUrl ? [[item.path, item.signedUrl] as const] : []));
  const events = new Map((await listTournaments()).map((tournament) => [tournament.slug, tournament]));

  return rows.map((row) => {
    const tournament = events.get(row.tournament_slug);
    const game = getGame(tournament?.game ?? "");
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
      game: tournament?.game ? game.id : "other",
      gameName: tournament?.game ? game.name : "Other",
      submitted: submitted.format(new Date(row.created_at)),
      teamStatus: team?.status ?? "pending",
      transactionId: "transaction_id" in row && typeof row.transaction_id === "string" ? row.transaction_id : "",
      members: registrationMembers({ members: "members" in row ? row.members : [] }),
      teamType: tournament?.teamType ?? "squad",
      paymentMethod: paymentMethodIds.find((id) => id === row.payment_method) ?? "",
      teamLogoUrl: typeof row.team_logo_url === "string" ? row.team_logo_url : "",
      paymentScreenshotUrl: typeof row.payment_screenshot_key === "string" ? proofUrls.get(row.payment_screenshot_key) ?? "" : "",
      feeAmount: Number(row.fee_amount ?? tournament?.registrationFee ?? 0),
      feeStatus: row.fee_status === "accepted" || row.fee_status === "rejected" ? row.fee_status : "unreviewed",
      bannerUrl: tournament?.bannerUrl ?? "",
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
  members: TournamentMember[];
};

export async function listTournamentRegistrations(slug: string): Promise<TournamentRegistration[]> {
  const { data, error } = await createSupabase()
    .from("registrations")
    .select("*")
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
    members: registrationMembers({ members: "members" in row ? row.members : [] }),
  }));
}

export function registrationGameCards(rows: RegistrationRecord[]): RegistrationGameCard[] {
  const cards = new Map<string, RegistrationGameCard>();

  for (const row of rows) {
    const current = cards.get(row.game);
    if (current) {
      current.count += 1;
      if (!current.bannerUrl && row.bannerUrl) current.bannerUrl = row.bannerUrl;
      if (!current.tournaments.some((event) => event.title === row.tournament)) {
        current.tournaments.push({ title: row.tournament, deadline: row.registrationDeadline, status: row.registrationStatus });
      }
      continue;
    }
    const game = getGame(row.game);
    cards.set(row.game, {
      id: row.game,
      name: row.gameName || game.name,
      short: game.short,
      accent: game.accent,
      count: 1,
      bannerUrl: row.bannerUrl,
      tournaments: [{ title: row.tournament, deadline: row.registrationDeadline, status: row.registrationStatus }],
    });
  }

  return [...cards.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}
