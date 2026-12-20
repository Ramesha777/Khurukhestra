export type GameId =
  | "pubg-mobile"
  | "free-fire"
  | "cod-mobile"
  | "efootball"
  | "tekken"
  | "valorant"
  | "chess";

export type TournamentFormat = "battle-royale" | "battleground" | "bracket" | "league" | "round-robin" | "swiss";

export type ResultsFormat = "table" | "bracket";
export type TournamentTeamType = "solo" | "duo" | "squad";

export interface TournamentMember {
  name: string;
  playerId: string;
}

export type TournamentStatus =
  | "registration-open"
  | "closing-soon"
  | "registration-closed"
  | "ongoing"
  | "completed";

export type TeamStatus = "confirmed" | "pending" | "checked-in" | "disqualified";

export interface Game {
  id: string;
  name: string;
  short: string;
  genre: string;
  blurb: string;
  accent: string;
}

export interface Team {
  id: string;
  name: string;
  captain: string;
  country: string;
  status: TeamStatus;
  members?: TournamentMember[];
  logoUrl?: string;
}

export interface PrizeTier {
  place: string;
  reward: string;
  amount: number;
}

export interface ScheduleMatch {
  id: string;
  label: string;
  date: string;
  time: string;
  map?: string;
  roomId?: string;
  status: "upcoming" | "live" | "completed";
}

export interface ScheduleGroup {
  name: string;
  matches: ScheduleMatch[];
}

export interface BracketMatch {
  id: string;
  teamA: string;
  teamB: string;
  scoreA?: string;
  scoreB?: string;
  winner?: string;
}

export interface BracketRound {
  name: string;
  matches: BracketMatch[];
}

export interface LeaderboardMatch {
  label: string;
  placement: number;
  kills: number;
  positionPoints: number;
  killPoints: number;
}

export interface LeaderboardRow {
  rank: number;
  teamId: string;
  played: number;
  positionPoints: number;
  killPoints: number;
  total: number;
  matches: LeaderboardMatch[];
}

export interface StandingRow {
  teamId: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  points: number;
}

export interface Placement {
  place: string;
  teamId: string;
}

export type MediaKind = "photo" | "video" | "poster";

export interface MediaItem {
  id: string;
  type: MediaKind;
  title: string;
  caption: string;
  category: "Gallery" | "Highlights" | "Posters" | "Moments";
  url?: string;
}

export interface UpdateItem {
  id: string;
  title: string;
  date: string;
  body: string;
  tag: string;
}

export interface TournamentSponsor {
  name: string;
  logoUrl: string;
  websiteUrl?: string;
}

export interface RuleBook {
  general: string[];
  registration: string[];
  gameplay: string[];
  disqualification: string[];
  conduct: string[];
  anticheat: string[];
}

export interface Tournament {
  slug: string;
  title: string;
  game: string;
  format: TournamentFormat;
  formatLabel: string;
  resultsFormat?: ResultsFormat;
  status: TournamentStatus;
  organizer: string;
  ownerId?: string;
  prizePool: number;
  registrationFee: number;
  registrationOpens: string;
  registrationDeadline: string;
  startDate: string;
  endDate: string;
  teamLimit: number;
  teamType?: TournamentTeamType;
  teamSize?: number;
  region: string;
  regions: string[];
  description: string;
  contactEmail: string;
  contactPhone?: string;
  contactWhatsapp?: string;
  bannerUrl?: string;
  sponsors?: TournamentSponsor[];
  featured?: boolean;
  prizes: PrizeTier[];
  rules: RuleBook;
  teams: Team[];
  groups?: ScheduleGroup[];
  bracket?: BracketRound[];
  leaderboard?: LeaderboardRow[];
  standings?: StandingRow[];
  placements?: Placement[];
  media: MediaItem[];
  updates: UpdateItem[];
}
