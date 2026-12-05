import type { BracketRound } from "@/lib/types";

export function bracketCapacity(teamLimit: number) {
  const limit = Math.max(2, Math.floor(teamLimit) || 2);
  return 2 ** Math.ceil(Math.log2(limit));
}

export function roundLabel(teamCount: number) {
  if (teamCount <= 2) return "Final";
  if (teamCount === 4) return "Semi-finals";
  if (teamCount === 8) return "Quarter-finals";
  return `Round of ${teamCount}`;
}

export function buildBracket(teamLimit: number, names: string[], slug: string): BracketRound[] {
  const size = bracketCapacity(teamLimit);
  const limit = Math.max(2, Math.floor(teamLimit) || 2);
  const slots = Array.from({ length: size }, (_, index) => {
    const name = names[index]?.trim();
    if (name) return name;
    if (index < limit) return `Slot ${index + 1}`;
    return "Bye";
  });

  const rounds: BracketRound[] = [];
  let remaining = size;
  for (let round = 0; remaining >= 2; round += 1) {
    const matchCount = remaining / 2;
    rounds.push({
      name: roundLabel(remaining),
      matches: Array.from({ length: matchCount }, (_, match) => ({
        id: `${slug}-r${round}-m${match}`,
        teamA: round === 0 ? slots[match * 2] : "TBD",
        teamB: round === 0 ? slots[match * 2 + 1] : "TBD",
      })),
    });
    remaining = matchCount;
  }
  return rounds;
}

export function ensureBracket(existing: BracketRound[] | undefined, teamLimit: number, names: string[], slug: string) {
  const size = bracketCapacity(teamLimit);
  const rounds = Math.log2(size);
  if (existing?.[0]?.matches.length === size / 2 && existing.length === rounds) return existing;
  return buildBracket(teamLimit, names, slug);
}

function isOpenName(name: string) {
  return name !== "TBD" && name !== "Bye" && name.trim() !== "";
}

export function applyWinner(rounds: BracketRound[], matchId: string, winner: string) {
  const next = structuredClone(rounds);
  let roundIndex = -1;
  let matchIndex = -1;
  for (let index = 0; index < next.length; index += 1) {
    const found = next[index].matches.findIndex((match) => match.id === matchId);
    if (found >= 0) {
      roundIndex = index;
      matchIndex = found;
      break;
    }
  }
  if (roundIndex < 0) return rounds;

  const match = next[roundIndex].matches[matchIndex];
  if (winner !== match.teamA && winner !== match.teamB) return rounds;
  if (!isOpenName(winner)) return rounds;

  const previous = match.winner;
  if (previous && previous !== winner) clearAdvance(next, roundIndex, matchIndex);
  match.winner = winner;

  if (roundIndex < next.length - 1) {
    const destination = next[roundIndex + 1].matches[Math.floor(matchIndex / 2)];
    const slot = matchIndex % 2 === 0 ? "teamA" : "teamB";
    destination[slot] = winner;
  }
  return next;
}

function clearAdvance(rounds: BracketRound[], roundIndex: number, matchIndex: number) {
  const match = rounds[roundIndex].matches[matchIndex];
  const previous = match.winner;
  match.winner = undefined;
  if (!previous || roundIndex >= rounds.length - 1) return;

  const destination = rounds[roundIndex + 1].matches[Math.floor(matchIndex / 2)];
  const slot = matchIndex % 2 === 0 ? "teamA" : "teamB";
  if (destination[slot] !== previous) return;
  destination[slot] = "TBD";
  if (destination.winner === previous) clearAdvance(rounds, roundIndex + 1, Math.floor(matchIndex / 2));
}
