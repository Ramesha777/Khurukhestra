import type { LiveStream } from "@/lib/live-streams";

export type ScoringRule = {
  position: number;
  points: number;
};

export type Entrant = {
  id: string;
  name: string;
  members: { name: string; playerId: string }[];
};

export type ResultInput = {
  teamId: string;
  position: number;
  kills: number;
};

export type ScoredResult = ResultInput & {
  placementPoints: number;
  killPoints: number;
  totalPoints: number;
};

export type BattlegroundResultView = {
  teamId: string;
  teamName: string;
  position: number;
  placementPoints: number;
  kills: number;
  killPoints: number;
  totalPoints: number;
};

export type PlayerKillView = {
  teamId: string;
  memberIndex: number;
  playerName: string;
  playerId: string;
  kills: number;
};

export type BattlegroundMatchView = {
  id: string;
  stageId: string;
  stageName: string;
  groupId: string;
  groupName: string;
  matchNumber: number;
  mapName: string;
  date: string;
  time: string;
  roomId: string;
  liveStream?: LiveStream;
  results: BattlegroundResultView[];
  players: PlayerKillView[];
};

export type BattlegroundGroupView = {
  id: string;
  name: string;
  teamIds: string[];
  matches: { id: string; matchNumber: number; mapName: string; date: string; time: string; roomId: string; posted: boolean }[];
};

export type BattlegroundStageView = {
  id: string;
  name: string;
  groups: BattlegroundGroupView[];
};

export type StandingMatch = {
  matchId: string;
  label: string;
  position: number;
  kills: number;
  placementPoints: number;
  killPoints: number;
  totalPoints: number;
};

export type StandingRow = {
  rank: number;
  teamId: string;
  teamName: string;
  played: number;
  kills: number;
  placementPoints: number;
  killPoints: number;
  totalPoints: number;
  wins: number;
  matches: StandingMatch[];
};

export type BattlegroundBoard = {
  ready: boolean;
  scheduleReady: boolean;
  pointsPerKill: number | null;
  publishMvp: boolean;
  rules: ScoringRule[];
  stages: BattlegroundStageView[];
  matches: BattlegroundMatchView[];
  entrants: Entrant[];
};

