import type { RuleBook, TournamentFormat } from "@/lib/types";

const gameplay: Record<TournamentFormat, string[]> = {
  "battle-royale": [
    "Scoring uses the published placement table plus one point for each elimination.",
    "Teams play only in the lobby assigned to their group. A team in the wrong room voids that game for itself.",
    "A referee pause is available when more than half the roster disconnects before the zone starts moving.",
    "The patch, limited-time mode, and banned utility are the ones named in the latest update on this page.",
  ],
  bracket: [
    "The series length on the match card is final. The winner is the first side to take the required games.",
    "The higher seed picks side, map, or stage first. After that, the choice alternates.",
    "A disconnect can pause the match only before the round locks. Once play starts, the game's own forfeit rule applies.",
    "The bracket updates when both captains confirm the score, or when the referee posts it.",
  ],
  "round-robin": [
    "A win is worth 3 points, a draw is worth 1, and a loss is worth 0.",
    "The time control and board printed on the match card are the ones that count.",
    "Both players must be seated within 10 minutes of the start time. A no-show is recorded as a loss.",
    "Ties on points are broken by the direct encounter, then by number of wins.",
  ],
  battleground: [
    "Placement points come from the scoring table saved for this tournament.",
    "Each elimination is worth the points-per-kill value saved for this tournament.",
    "A team's match total is placement points plus kill points.",
    "Tied teams are ordered by total points, then kills, then first-place finishes, then the latest match.",
  ],
  league: [
    "League points are the ones published for this competition.",
    "The fixture list on the schedule is the one that is played.",
    "A forfeit is recorded by the match desk.",
    "The tie-break printed for this event is the one that decides a tie on points.",
  ],
  swiss: [
    "Swiss pairings are posted before each round.",
    "The win condition on the match card is final.",
    "A no-show is scored as a loss for the next pairing.",
    "The standings after the last round decide who advances.",
  ],
};

export function buildRules(game: string, format: TournamentFormat): RuleBook {
  return {
    general: [
      `${game} matches follow the format, map pool, and time limits published on this tournament page.`,
      "Only the team captain can file a dispute, and it must arrive within 15 minutes of the match ending.",
      "Once the match desk posts a review note, that decision stands for the event.",
      "Coaches, substitutes, and spectators stay in the slots assigned in the lobby rules.",
    ],
    registration: [
      "A team is registered only after the fee reference is confirmed and the full roster is submitted.",
      "Rosters lock at the registration deadline. An emergency substitute needs written approval from the desk.",
      "A player can appear on one roster only in this tournament.",
      "Entry fees are refunded if Khurukshetra cancels the event. A missed check-in is not refunded.",
    ],
    gameplay: gameplay[format],
    disqualification: [
      "Arriving more than 10 minutes after the published start can be scored as a loss or a last-place lobby.",
      "Playing on an account that is not on the locked roster forfeits the match.",
      "Harassment, hate speech, or match-fixing removes the team and can void prize money.",
      "Ignoring a referee after a warning, or refusing to join the published room, is a forfeit.",
    ],
    conduct: [
      "Captains speak for the team in official channels. Everyone else stays in team chat during a live dispute.",
      "Disagreement with a ruling stays factual. Personal attacks toward staff or players are not allowed.",
      "If a stream delay is required, it is announced before the match and applies to every team.",
      "Prize claims use the legal name and payment details submitted at registration.",
    ],
    anticheat: [
      "Tools that automate aim, information, or inputs are banned, including hardware that does the same job.",
      "The desk can request a device check or a replay before a result is confirmed.",
      "Refusing a check, or playing on a device that fails it, forfeits the match.",
      "Account sharing and boosting are treated as cheating.",
    ],
  };
}
