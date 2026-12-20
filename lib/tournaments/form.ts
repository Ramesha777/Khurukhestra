import { getGame, resolveTournamentGame } from "@/lib/data/games";
import { buildRules } from "@/lib/data/rules";
import { site } from "@/lib/site";
import { ensureBracket } from "@/lib/tournaments/bracket";
import { statusFromDates } from "@/lib/tournaments/status";
import type { ResultsFormat, Tournament, TournamentFormat, TournamentSponsor, TournamentStatus, TournamentTeamType } from "@/lib/types";

export type TournamentFields = {
  slug: string;
  title: string;
  game: string;
  format: TournamentFormat;
  status: TournamentStatus;
  organizer: string;
  prizePool: number;
  registrationFee: number;
  registrationOpens: string;
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  teamLimit: number;
  teamType: TournamentTeamType;
  teamSize: number;
  region: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  contactWhatsapp: string;
  bannerUrl: string;
  sponsors: TournamentSponsor[];
  featured: boolean;
  resultsFormat: ResultsFormat;
};

const formats = new Set<TournamentFormat>(["battle-royale", "battleground", "bracket", "league", "round-robin", "swiss"]);
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function contactDial(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("977")) return digits;
  if (digits.startsWith("0")) return `977${digits.slice(1)}`;
  if (digits.length === 10) return `977${digits}`;
  return digits;
}
const teamTypes = new Set<TournamentTeamType>(["solo", "duo", "squad"]);

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function isImageLink(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function formatLabel(format: TournamentFormat) {
  if (format === "battleground" || format === "battle-royale") return "Battleground";
  if (format === "bracket") return "Bracket Elimination";
  if (format === "league") return "League";
  if (format === "swiss") return "Swiss";
  return "Round Robin";
}

export function readTournamentFields(formData: FormData, existingSlug?: string) {
  const errors: Record<string, string> = {};
  const title = text(formData, "title");
  const slug = existingSlug || slugify(text(formData, "slug") || title);
  const gameName = text(formData, "game");
  const game = resolveTournamentGame(gameName);
  const format = text(formData, "format") as TournamentFormat;
  const organizer = text(formData, "organizer");
  const region = text(formData, "region");
  const description = text(formData, "description");
  const contactEmail = text(formData, "contactEmail");
  const contactPhone = text(formData, "contactPhone");
  const contactWhatsapp = text(formData, "contactWhatsapp");
  const bannerUrl = text(formData, "bannerUrl");
  const sponsorNames = formData.getAll("sponsorName").map((value) => typeof value === "string" ? value.trim() : "");
  const sponsorLogoUrls = formData.getAll("sponsorLogoUrl").map((value) => typeof value === "string" ? value.trim() : "");
  const sponsorWebsiteUrls = formData.getAll("sponsorWebsiteUrl").map((value) => typeof value === "string" ? value.trim() : "");
  const sponsorCount = Math.max(sponsorNames.length, sponsorLogoUrls.length, sponsorWebsiteUrls.length);
  const sponsors = Array.from({ length: sponsorCount }, (_, index) => ({
    name: sponsorNames[index] ?? "",
    logoUrl: sponsorLogoUrls[index] ?? "",
    websiteUrl: sponsorWebsiteUrls[index] ?? "",
  })).filter((sponsor) => sponsor.name || sponsor.logoUrl || sponsor.websiteUrl);
  const prizePool = Number(text(formData, "prizePool"));
  const registrationFee = Number(text(formData, "registrationFee"));
  const teamLimit = Number(text(formData, "teamLimit"));
  const teamType = text(formData, "teamType") as TournamentTeamType;
  const requestedTeamSize = Number(text(formData, "teamSize"));
  const teamSize = teamType === "solo" ? 1 : teamType === "duo" ? 2 : requestedTeamSize;
  const registrationOpens = text(formData, "registrationOpens");
  const registrationDeadline = text(formData, "registrationDeadline");
  const startDate = text(formData, "startDate");
  const endDate = text(formData, "endDate");

  if (title.length < 3) errors.title = "Title must be at least 3 characters.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) errors.slug = "Use a short lowercase slug, like kathmandu-royale.";
  if (gameName.length < 2) errors.game = "Enter the game name.";
  else if (gameName.length > 60) errors.game = "Game name must be 60 characters or fewer.";
  if (!formats.has(format)) errors.format = "Choose a format.";
  if (!teamTypes.has(teamType)) errors.teamType = "Choose a tournament type.";
  if (teamType === "squad" && (!Number.isInteger(teamSize) || teamSize < 3 || teamSize > 8)) {
    errors.teamSize = "Squads must have between 3 and 8 players.";
  }
  if (organizer.length < 2) errors.organizer = "Organizer is required.";
  if (region.length < 2) errors.region = "Region is required.";
  if (description.length < 12) errors.description = "Add a short description.";
  if (!emailPattern.test(contactEmail)) errors.contactEmail = "Enter a valid contact email.";
  if (contactPhone && !/^\d{8,15}$/.test(contactDial(contactPhone))) errors.contactPhone = "Enter a phone number players can call.";
  if (contactWhatsapp && !/^\d{8,15}$/.test(contactDial(contactWhatsapp))) errors.contactWhatsapp = "Enter a WhatsApp number.";
  if (bannerUrl && !isImageLink(bannerUrl)) errors.bannerUrl = "Paste a link that starts with https://.";
  if (sponsors.length > 20) errors.sponsors = "Add no more than 20 sponsors.";
  for (const sponsor of sponsors) {
    if (!sponsor.name) errors.sponsors = "Add a name for each sponsor.";
    else if (sponsor.name.length > 80) errors.sponsors = "Sponsor names must be 80 characters or fewer.";
    if (sponsor.logoUrl && !isImageLink(sponsor.logoUrl)) errors.sponsors = "Sponsor logos need a valid image URL.";
    if (sponsor.websiteUrl && !isImageLink(sponsor.websiteUrl)) errors.sponsors = "Sponsor links need a valid URL that starts with https://.";
  }
  if (!Number.isFinite(prizePool) || prizePool < 0) errors.prizePool = "Prize pool must be zero or more.";
  if (!Number.isFinite(registrationFee) || registrationFee < 0) errors.registrationFee = "Fee must be zero or more.";
  if (!Number.isInteger(teamLimit) || teamLimit < 2) errors.teamLimit = "Team limit must be at least 2.";
  for (const [key, value] of [
    ["registrationOpens", registrationOpens],
    ["registrationDeadline", registrationDeadline],
    ["startDate", startDate],
    ["endDate", endDate],
  ] as const) {
    if (!datePattern.test(value)) errors[key] = "Choose a date.";
  }
  if (!errors.registrationOpens && !errors.registrationDeadline && registrationOpens > registrationDeadline) {
    errors.registrationDeadline = "Deadline must be on or after opening day.";
  }
  if (!errors.startDate && !errors.endDate && startDate > endDate) {
    errors.endDate = "End date must be on or after the start date.";
  }

  const fields: TournamentFields = {
    slug,
    title,
    game,
    format,
    status: statusFromDates({
      status: "registration-open",
      registrationOpens,
      registrationDeadline,
      startDate,
      endDate,
    }),
    organizer,
    prizePool,
    registrationFee,
    registrationOpens,
    registrationDeadline,
    startDate,
    endDate,
    teamLimit,
    teamType,
    teamSize,
    region,
    description,
    contactEmail,
    contactPhone,
    contactWhatsapp,
    bannerUrl,
    sponsors,
    featured: formData.get("featured") === "on",
    resultsFormat: text(formData, "resultsFormat") === "bracket" ? "bracket" : "table",
  };

  return { errors, fields };
}

export function tournamentFromFields(fields: TournamentFields, existing?: Tournament): Tournament {
  const game = getGame(fields.game);
  const formatChanged = !existing || existing.game !== fields.game || existing.format !== fields.format;

  return {
    ...(existing ?? {
      teams: [],
      media: [],
      updates: [],
      prizes: [{ place: "Champion", reward: "Prize pool", amount: fields.prizePool }],
    }),
    slug: existing?.slug ?? fields.slug,
    title: fields.title,
    game: fields.game,
    format: fields.format,
    formatLabel: formatLabel(fields.format),
    status: fields.status,
    organizer: fields.organizer,
    prizePool: fields.prizePool,
    registrationFee: fields.registrationFee,
    registrationOpens: fields.registrationOpens,
    registrationDeadline: fields.registrationDeadline,
    startDate: fields.startDate,
    endDate: fields.endDate,
    teamLimit: fields.teamLimit,
    teamType: fields.teamType,
    teamSize: fields.teamSize,
    region: fields.region,
    regions: [fields.region],
    description: fields.description,
    contactEmail: fields.contactEmail,
    contactPhone: fields.contactPhone || undefined,
    contactWhatsapp: fields.contactWhatsapp || undefined,
    bannerUrl: fields.bannerUrl || undefined,
    sponsors: fields.sponsors,
    featured: fields.featured,
    resultsFormat: fields.resultsFormat,
    bracket:
      fields.resultsFormat === "bracket"
        ? ensureBracket(
            existing?.bracket,
            fields.teamLimit,
            (existing?.teams ?? []).map((team) => team.name),
            existing?.slug ?? fields.slug,
          )
        : existing?.bracket,
    rules: formatChanged || !existing ? buildRules(game?.name ?? fields.game, fields.format) : existing.rules,
    prizes: existing?.prizes?.length
      ? existing.prizes
      : [{ place: "Champion", reward: "Prize pool", amount: fields.prizePool }],
    teams: existing?.teams ?? [],
    media: existing?.media ?? [],
    updates: existing?.updates ?? [],
  };
}

export function blankTournamentFields(): TournamentFields {
  return {
    slug: "",
    title: "",
    game: "pubg-mobile",
    format: "battleground",
    status: "registration-open",
    organizer: site.name,
    prizePool: 0,
    registrationFee: 0,
    registrationOpens: "",
    registrationDeadline: "",
    startDate: "",
    endDate: "",
    teamLimit: 16,
    teamType: "squad",
    teamSize: 4,
    region: "Nepal",
    description: "",
    contactEmail: site.email,
    contactPhone: "",
    contactWhatsapp: "",
    bannerUrl: "",
    sponsors: [],
    featured: false,
    resultsFormat: "table",
  };
}
