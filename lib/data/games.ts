import type { Game, GameId } from "@/lib/types";

export const games: Game[] = [
  {
    id: "pubg-mobile",
    name: "PUBG Mobile",
    short: "PUBGM",
    genre: "Battle Royale",
    blurb: "Squad drops, zone reads, and placement that decides the lobby.",
    accent: "#f5b942",
  },
  {
    id: "free-fire",
    name: "Free Fire",
    short: "FF",
    genre: "Battle Royale",
    blurb: "Short matches, sharp rotations, and endgames that turn on one fight.",
    accent: "#ff6a2a",
  },
  {
    id: "cod-mobile",
    name: "COD Mobile",
    short: "CODM",
    genre: "Battle Royale",
    blurb: "Ranked gunplay with a points table built for multi-match nights.",
    accent: "#3ddc97",
  },
  {
    id: "efootball",
    name: "eFootball",
    short: "eFB",
    genre: "1v1",
    blurb: "Club rivalries settled over a single-elimination pitch.",
    accent: "#4cc3ff",
  },
  {
    id: "tekken",
    name: "Tekken",
    short: "TK",
    genre: "1v1 Fighting",
    blurb: "First to two, local stations, and a bracket that does not wait.",
    accent: "#ff4d6d",
  },
  {
    id: "valorant",
    name: "Valorant",
    short: "VAL",
    genre: "Tactical 5v5",
    blurb: "Map vetoes, agent comps, and a clean path to the final.",
    accent: "#ff5c73",
  },
  {
    id: "chess",
    name: "Chess",
    short: "Chess",
    genre: "Strategy",
    blurb: "Classical controls, recorded boards, and a table that tells the truth.",
    accent: "#e4dfd0",
  },
];

export const gameMap = Object.fromEntries(games.map((game) => [game.id, game])) as Record<
  GameId,
  Game
>;

function customGame(name: string): Game {
  const label = name.trim() || "Game";
  const short = label.replace(/[^A-Za-z0-9]/g, "").slice(0, 4).toUpperCase() || "GAME";
  return {
    id: label,
    name: label,
    short,
    genre: "Tournament",
    blurb: "",
    accent: "#dc2626",
  };
}

export function findCatalogGame(value: string) {
  const needle = value.trim().toLowerCase();
  if (!needle) return undefined;
  return games.find((game) => game.id === needle || game.name.toLowerCase() === needle);
}

export function resolveTournamentGame(value: string) {
  return findCatalogGame(value)?.id ?? value.trim();
}

export function getGame(id: string) {
  return findCatalogGame(id) ?? customGame(id);
}
