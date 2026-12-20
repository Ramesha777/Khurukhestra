import { getGame } from "@/lib/data/games";
import { formatOptions, isBattlegroundFormat } from "@/lib/labels";
import { blankTournamentFields, type TournamentFields } from "@/lib/tournaments/form";
import type { ResultsFormat, TournamentFormat, TournamentSponsor, TournamentTeamType } from "@/lib/types";

const draftVersion = 1;
const teamTypes = new Set<TournamentTeamType>(["solo", "duo", "squad"]);

export type TournamentDraftFields = {
  title: string;
  slug: string;
  game: string;
  format: TournamentFormat;
  teamType: TournamentTeamType;
  teamSize: string;
  organizer: string;
  prizePool: string;
  registrationFee: string;
  registrationOpens: string;
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  teamLimit: string;
  resultsFormat: ResultsFormat;
  region: string;
  contactEmail: string;
  contactPhone: string;
  contactWhatsapp: string;
  bannerUrl: string;
  description: string;
  featured: boolean;
  sponsors: TournamentSponsor[];
};

type StoredDraft = {
  v: number;
  savedAt: number;
  fields: TournamentDraftFields;
};

export function tournamentDraftKey(organizerId: string) {
  return `khurukshetra:tournament-create-draft:${organizerId}`;
}

export function draftFieldsFromTournament(values: TournamentFields): TournamentDraftFields {
  return {
    title: values.title,
    slug: values.slug,
    game: getGame(values.game).name,
    format: isBattlegroundFormat(values.format) ? "battleground" : values.format,
    teamType: values.teamType,
    teamSize: String(values.teamSize),
    organizer: values.organizer,
    prizePool: String(values.prizePool),
    registrationFee: String(values.registrationFee),
    registrationOpens: values.registrationOpens,
    registrationDeadline: values.registrationDeadline,
    startDate: values.startDate,
    endDate: values.endDate,
    teamLimit: String(values.teamLimit),
    resultsFormat: values.resultsFormat,
    region: values.region,
    contactEmail: values.contactEmail,
    contactPhone: values.contactPhone,
    contactWhatsapp: values.contactWhatsapp,
    bannerUrl: values.bannerUrl,
    description: values.description,
    featured: values.featured,
    sponsors: values.sponsors.map((sponsor) => ({ name: sponsor.name, logoUrl: sponsor.logoUrl, websiteUrl: sponsor.websiteUrl ?? "" })),
  };
}

export function blankTournamentDraftFields() {
  return draftFieldsFromTournament(blankTournamentFields());
}

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function readSponsors(value: unknown): TournamentSponsor[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 20).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const sponsor = item as Record<string, unknown>;
    return [{ name: text(sponsor.name), logoUrl: text(sponsor.logoUrl), websiteUrl: text(sponsor.websiteUrl) }];
  });
}

export function parseTournamentDraft(value: unknown): TournamentDraftFields | null {
  if (!value || typeof value !== "object") return null;
  const stored = value as Partial<StoredDraft>;
  if (stored.v !== draftVersion || !stored.fields || typeof stored.fields !== "object") return null;
  const fields = stored.fields as Record<string, unknown>;
  const blank = blankTournamentDraftFields();
  const game = text(fields.game);
  const format = text(fields.format) as TournamentFormat;
  const teamType = text(fields.teamType) as TournamentTeamType;
  const resultsFormat = text(fields.resultsFormat) === "bracket" ? "bracket" : "table";

  return {
    title: text(fields.title),
    slug: text(fields.slug),
    game: game.trim() ? getGame(game).name : blank.game,
    format: formatOptions.includes(format) || format === "battle-royale" ? (isBattlegroundFormat(format) ? "battleground" : format) : blank.format,
    teamType: teamTypes.has(teamType) ? teamType : blank.teamType,
    teamSize: text(fields.teamSize) || blank.teamSize,
    organizer: text(fields.organizer),
    prizePool: text(fields.prizePool),
    registrationFee: text(fields.registrationFee),
    registrationOpens: text(fields.registrationOpens),
    registrationDeadline: text(fields.registrationDeadline),
    startDate: text(fields.startDate),
    endDate: text(fields.endDate),
    teamLimit: text(fields.teamLimit),
    resultsFormat,
    region: text(fields.region),
    contactEmail: text(fields.contactEmail),
    contactPhone: text(fields.contactPhone),
    contactWhatsapp: text(fields.contactWhatsapp),
    bannerUrl: text(fields.bannerUrl),
    description: text(fields.description),
    featured: fields.featured === true,
    sponsors: readSponsors(fields.sponsors),
  };
}

export function tournamentDraftIsDirty(fields: TournamentDraftFields) {
  return JSON.stringify(fields) !== JSON.stringify(blankTournamentDraftFields());
}

export function readTournamentDraft(organizerId: string): TournamentDraftFields | null {
  if (!organizerId || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(tournamentDraftKey(organizerId));
    if (!raw) return null;
    return parseTournamentDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeTournamentDraft(organizerId: string, fields: TournamentDraftFields) {
  if (!organizerId || typeof window === "undefined") return false;
  try {
    const payload: StoredDraft = {
      v: draftVersion,
      savedAt: Date.now(),
      fields: { ...fields, game: fields.game.trim() ? getGame(fields.game).name : fields.game },
    };
    window.localStorage.setItem(tournamentDraftKey(organizerId), JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearTournamentDraft(organizerId: string) {
  if (!organizerId || typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(tournamentDraftKey(organizerId));
  } catch {
    // Private mode or blocked storage should not break the form.
  }
}
