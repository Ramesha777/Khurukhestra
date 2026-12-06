import type { BracketMatch, BracketRound } from "@/lib/types";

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
  return syncThirdPlace(rounds);
}

export function isThirdRound(round: BracketRound) {
  return round.name.toLowerCase().includes("third");
}

export function mainRounds(rounds: BracketRound[]) {
  return rounds.filter((round) => !isThirdRound(round));
}

export function matchLoser(match: BracketMatch) {
  if (!match.winner || !isOpenName(match.winner)) return undefined;
  const other = match.winner === match.teamA ? match.teamB : match.winner === match.teamB ? match.teamA : undefined;
  return other && isOpenName(other) ? other : undefined;
}

export function syncThirdPlace(rounds: BracketRound[]) {
  const main = mainRounds(rounds);
  if (main.length < 2) return main;
  const semis = main[main.length - 2];
  const finalRound = main[main.length - 1];
  if (semis.matches.length !== 2 || finalRound.matches.length !== 1) return main;

  const finalMatch = finalRound.matches[0];
  const existing = rounds.find(isThirdRound)?.matches[0];
  const teamA = matchLoser(semis.matches[0]) ?? "TBD";
  const teamB = matchLoser(semis.matches[1]) ?? "TBD";
  const sameA = existing?.teamA === teamA;
  const sameB = existing?.teamB === teamB;
  const winner = existing?.winner === teamA || existing?.winner === teamB ? existing.winner : undefined;

  return [
    ...main,
    {
      name: "Third place",
      matches: [
        {
          id: existing?.id ?? `${finalMatch.id}-third`,
          teamA,
          teamB,
          ...(sameA && existing?.scoreA ? { scoreA: existing.scoreA } : {}),
          ...(sameB && existing?.scoreB ? { scoreB: existing.scoreB } : {}),
          ...(winner ? { winner } : {}),
        },
      ],
    },
  ];
}

export function ensureBracket(existing: BracketRound[] | undefined, teamLimit: number, names: string[], slug: string) {
  const size = bracketCapacity(teamLimit);
  const rounds = Math.log2(size);
  const main = mainRounds(existing ?? []);
  if (main[0]?.matches.length === size / 2 && main.length === rounds) return syncThirdPlace(existing ?? []);
  return buildBracket(teamLimit, names, slug);
}

function isOpenName(name: string) {
  return name !== "TBD" && name !== "Bye" && name.trim() !== "";
}

export function applyWinner(rounds: BracketRound[], matchId: string, winner: string) {
  const next = syncThirdPlace(structuredClone(rounds));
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
  if (isThirdRound(next[roundIndex]) && (!isOpenName(match.teamA) || !isOpenName(match.teamB))) return rounds;

  if (isThirdRound(next[roundIndex])) {
    match.winner = winner;
    return next;
  }

  const previous = match.winner;
  if (previous && previous !== winner) clearAdvance(next, roundIndex, matchIndex);
  match.winner = winner;

  const following = next[roundIndex + 1];
  if (following && !isThirdRound(following)) {
    const destination = following.matches[Math.floor(matchIndex / 2)];
    const slot = matchIndex % 2 === 0 ? "teamA" : "teamB";
    destination[slot] = winner;
  }
  return syncThirdPlace(next);
}

function clearAdvance(rounds: BracketRound[], roundIndex: number, matchIndex: number) {
  const match = rounds[roundIndex].matches[matchIndex];
  const previous = match.winner;
  match.winner = undefined;
  const following = rounds[roundIndex + 1];
  if (!previous || !following || isThirdRound(following)) return;

  const destination = following.matches[Math.floor(matchIndex / 2)];
  const slot = matchIndex % 2 === 0 ? "teamA" : "teamB";
  if (destination[slot] !== previous) return;
  destination[slot] = "TBD";
  if (destination.winner === previous) clearAdvance(rounds, roundIndex + 1, Math.floor(matchIndex / 2));
}
