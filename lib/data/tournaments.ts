import { buildRules } from "@/lib/data/rules";
import { clubName, lineup } from "@/lib/data/teams";
import type {
  BracketRound,
  LeaderboardMatch,
  LeaderboardRow,
  MediaItem,
  ScheduleGroup,
  StandingRow,
  Tournament,
  UpdateItem,
} from "@/lib/types";

function media(slug: string, game: string): MediaItem[] {
  return [
    {
      id: `${slug}-gallery-1`,
      type: "photo",
      category: "Gallery",
      title: `${game} stage check`,
      caption: "Desk, player cameras, and the call time before doors open.",
    },
    {
      id: `${slug}-moment-1`,
      type: "photo",
      category: "Moments",
      title: "Captain briefing",
      caption: "Rules walkthrough with the floor referee and the locked roster.",
    },
    {
      id: `${slug}-highlight-1`,
      type: "video",
      category: "Highlights",
      title: "Opening lobby",
      caption: "The first two minutes of the broadcast, before the lobby locks.",
    },
    {
      id: `${slug}-highlight-2`,
      type: "video",
      category: "Highlights",
      title: "Match point",
      caption: "The fight, map, or board that decided the window.",
    },
    {
      id: `${slug}-poster-1`,
      type: "poster",
      category: "Posters",
      title: "Official key art",
      caption: "Registration artwork used on the event page and community channels.",
    },
    {
      id: `${slug}-gallery-2`,
      type: "photo",
      category: "Moments",
      title: "Arena floor",
      caption: "Stations, headsets, and the rail where squads wait for the next call.",
    },
  ];
}

function updates(slug: string, items: Omit<UpdateItem, "id">[]): UpdateItem[] {
  return items.map((item, index) => ({ ...item, id: `${slug}-update-${index + 1}` }));
}

function brMatch(label: string, placement: number, kills: number): LeaderboardMatch {
  const placementPoints = [0, 15, 12, 10, 8, 6, 4, 2, 1][placement] ?? 0;
  return { label, placement, kills, positionPoints: placementPoints, killPoints: kills };
}

function leaderboard(rows: { teamId: string; matches: LeaderboardMatch[] }[]): LeaderboardRow[] {
  return rows
    .map((row) => {
      const positionPoints = row.matches.reduce((sum, match) => sum + match.positionPoints, 0);
      const killPoints = row.matches.reduce((sum, match) => sum + match.killPoints, 0);
      return {
        rank: 0,
        teamId: row.teamId,
        played: row.matches.length,
        positionPoints,
        killPoints,
        total: positionPoints + killPoints,
        matches: row.matches,
      };
    })
    .sort((a, b) => b.total - a.total || a.teamId.localeCompare(b.teamId))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

function pairRound(name: string, names: string[]): BracketRound {
  const matches = [];
  for (let index = 0; index < names.length; index += 2) {
    matches.push({
      id: `${name}-${index / 2 + 1}`,
      teamA: names[index] ?? "TBD",
      teamB: names[index + 1] ?? "TBD",
    });
  }
  return { name, matches };
}

const codLeaderboard = leaderboard([
  {
    teamId: "kings",
    matches: [brMatch("Match 1", 1, 8), brMatch("Match 2", 2, 6), brMatch("Match 3", 1, 7)],
  },
  {
    teamId: "pulse",
    matches: [brMatch("Match 1", 2, 5), brMatch("Match 2", 1, 4), brMatch("Match 3", 3, 5)],
  },
  {
    teamId: "legion",
    matches: [brMatch("Match 1", 3, 6), brMatch("Match 2", 4, 4), brMatch("Match 3", 2, 6)],
  },
  {
    teamId: "blaze",
    matches: [brMatch("Match 1", 4, 3), brMatch("Match 2", 3, 5), brMatch("Match 3", 5, 4)],
  },
  {
    teamId: "wolves",
    matches: [brMatch("Match 1", 5, 4), brMatch("Match 2", 6, 3), brMatch("Match 3", 4, 5)],
  },
  {
    teamId: "chargers",
    matches: [brMatch("Match 1", 6, 2), brMatch("Match 2", 5, 4), brMatch("Match 3", 6, 3)],
  },
  {
    teamId: "nova",
    matches: [brMatch("Match 1", 8, 1), brMatch("Match 2", 7, 2), brMatch("Match 3", 7, 2)],
  },
  {
    teamId: "everest",
    matches: [brMatch("Match 1", 7, 3), brMatch("Match 2", 8, 1), brMatch("Match 3", 8, 2)],
  },
]);

const chessSides = {
  A: "Kathmandu Kings",
  B: "Pokhara Pulse",
  C: "Lalitpur Legion",
  D: "Butwal Blaze",
  E: "Biratnagar Wolves",
  F: "Dharan Drift",
} as const;

type ChessSide = keyof typeof chessSides;

const chessFixtures: {
  round: string;
  date: string;
  time: string;
  a: ChessSide;
  b: ChessSide;
  result: "a" | "b" | "draw";
}[] = [
  { round: "Round 1", date: "2026-11-15", time: "10:00 NPT", a: "A", b: "B", result: "a" },
  { round: "Round 1", date: "2026-11-15", time: "10:00 NPT", a: "C", b: "D", result: "a" },
  { round: "Round 1", date: "2026-11-15", time: "10:00 NPT", a: "E", b: "F", result: "a" },
  { round: "Round 2", date: "2026-11-15", time: "14:00 NPT", a: "A", b: "C", result: "a" },
  { round: "Round 2", date: "2026-11-15", time: "14:00 NPT", a: "E", b: "B", result: "a" },
  { round: "Round 2", date: "2026-11-15", time: "14:00 NPT", a: "D", b: "F", result: "a" },
  { round: "Round 3", date: "2026-11-16", time: "10:00 NPT", a: "D", b: "A", result: "a" },
  { round: "Round 3", date: "2026-11-16", time: "10:00 NPT", a: "C", b: "E", result: "a" },
  { round: "Round 3", date: "2026-11-16", time: "10:00 NPT", a: "B", b: "F", result: "a" },
  { round: "Round 4", date: "2026-11-16", time: "14:00 NPT", a: "A", b: "E", result: "draw" },
  { round: "Round 4", date: "2026-11-16", time: "14:00 NPT", a: "B", b: "D", result: "a" },
  { round: "Round 4", date: "2026-11-16", time: "14:00 NPT", a: "C", b: "F", result: "a" },
  { round: "Round 5", date: "2026-11-16", time: "17:30 NPT", a: "F", b: "A", result: "a" },
  { round: "Round 5", date: "2026-11-16", time: "17:30 NPT", a: "E", b: "D", result: "a" },
  { round: "Round 5", date: "2026-11-16", time: "17:30 NPT", a: "B", b: "C", result: "draw" },
];

const chessGroups: ScheduleGroup[] = ["Round 1", "Round 2", "Round 3", "Round 4", "Round 5"].map(
  (round) => ({
    name: round,
    matches: chessFixtures
      .filter((fixture) => fixture.round === round)
      .map((fixture, index) => ({
        id: `chess-${round}-${index + 1}`,
        label: `${chessSides[fixture.a]} vs ${chessSides[fixture.b]}`,
        date: fixture.date,
        time: fixture.time,
        map: "Classical 15+10",
        roomId: `Board ${index + 1}`,
        status: "completed" as const,
      })),
  }),
);

const chessId: Record<ChessSide, string> = {
  A: "kings",
  B: "pulse",
  C: "legion",
  D: "blaze",
  E: "wolves",
  F: "drift",
};

const chessStandings: StandingRow[] = (Object.keys(chessSides) as ChessSide[])
  .map((side) => {
    const related = chessFixtures.filter((fixture) => fixture.a === side || fixture.b === side);
    let wins = 0;
    let losses = 0;
    let draws = 0;
    for (const fixture of related) {
      const isA = fixture.a === side;
      if (fixture.result === "draw") draws += 1;
      else if ((fixture.result === "a" && isA) || (fixture.result === "b" && !isA)) wins += 1;
      else losses += 1;
    }
    return {
      teamId: chessId[side],
      played: wins + losses + draws,
      wins,
      losses,
      draws,
      points: wins * 3 + draws,
    };
  })
  .sort((a, b) => b.points - a.points || b.wins - a.wins || a.teamId.localeCompare(b.teamId));

const efootballField = [
  "kings",
  "pulse",
  "legion",
  "blaze",
  "wolves",
  "drift",
  "chargers",
  "nova",
  "havoc",
  "royals",
  "everest",
  "ace",
  "jets",
  "forge",
  "iron",
  "peak",
].map(clubName);

function brGroups(
  prefix: string,
  maps: string[],
  date: string,
  status: "upcoming" | "live" | "completed",
): ScheduleGroup[] {
  return ["Group A", "Group B", "Group C"].map((group) => ({
    name: group,
    matches: [1, 2, 3].map((match) => ({
      id: `${prefix}-${group}-${match}`,
      label: `Match ${match}`,
      date,
      time: ["14:00 NPT", "16:00 NPT", "18:30 NPT"][match - 1],
      map: maps[match - 1],
      roomId: `${prefix.toUpperCase()}-${group.slice(-1)}${match}`,
      status,
    })),
  }));
}

export const tournaments: Tournament[] = [
  {
    slug: "kathmandu-royale-invitational",
    title: "Kathmandu Royale Invitational",
    game: "pubg-mobile",
    format: "battle-royale",
    formatLabel: "Battle Royale · Squads",
    status: "registration-open",
    organizer: "Khurukshetra",
    prizePool: 500000,
    registrationFee: 2000,
    registrationOpens: "2026-11-20",
    registrationDeadline: "2026-12-20",
    startDate: "2026-12-27",
    endDate: "2026-12-28",
    teamLimit: 24,
    region: "Nepal",
    regions: ["Nepal"],
    featured: true,
    description:
      "A two-day squad invitational in Kathmandu. Twelve teams drop in three groups across Erangel, Miramar, and Sanhok. Placement points and eliminations share one table, and the final lobby is seeded from that table.",
    contactEmail: "royale@khurukshetra.com",
    prizes: [
      { place: "1st", reward: "Champions", amount: 250000 },
      { place: "2nd", reward: "Finalists", amount: 120000 },
      { place: "3rd", reward: "Podium", amount: 70000 },
      { place: "MVP", reward: "Highest rated player", amount: 30000 },
      { place: "Fighter", reward: "Most eliminations", amount: 30000 },
    ],
    rules: buildRules("PUBG Mobile", "battle-royale"),
    teams: lineup(
      ["kings", "pulse", "legion", "blaze", "wolves", "drift", "chargers", "nova", "havoc", "royals"],
      { drift: "pending", havoc: "checked-in" },
    ),
    groups: brGroups("pubg", ["Erangel", "Miramar", "Sanhok"], "2026-12-27", "upcoming"),
    media: media("kathmandu-royale-invitational", "PUBG Mobile"),
    updates: updates("kathmandu-royale-invitational", [
      {
        title: "Registrations Open",
        date: "2026-11-20",
        tag: "Registration",
        body: "Squad slots are open. A team is confirmed when the NPR 2,000 reference matches the roster name.",
      },
      {
        title: "Match Schedule Released",
        date: "2026-12-01",
        tag: "Schedule",
        body: "Group A, B, and C each play three maps. Times are Nepal time and can move only through this page.",
      },
    ]),
  },
  {
    slug: "terai-fire-cup",
    title: "Terai Fire Cup",
    game: "free-fire",
    format: "battle-royale",
    formatLabel: "Battle Royale · Squads",
    status: "closing-soon",
    organizer: "Khurukshetra × Butwal Arcade",
    prizePool: 180000,
    registrationFee: 1000,
    registrationOpens: "2026-11-10",
    registrationDeadline: "2026-12-06",
    startDate: "2026-12-12",
    endDate: "2026-12-13",
    teamLimit: 16,
    region: "Nepal",
    regions: ["Lumbini", "Madhesh", "Koshi"],
    featured: true,
    description:
      "A provincial Free Fire cup for squads from Lumbini, Madhesh, and Koshi. Sixteen slots, three maps a day, and a points table that rewards both placement and fights.",
    contactEmail: "firecup@khurukshetra.com",
    prizes: [
      { place: "1st", reward: "Champions", amount: 90000 },
      { place: "2nd", reward: "Finalists", amount: 45000 },
      { place: "3rd", reward: "Podium", amount: 25000 },
      { place: "MVP", reward: "Series MVP", amount: 20000 },
    ],
    rules: buildRules("Free Fire", "battle-royale"),
    teams: lineup(
      ["blaze", "jets", "forge", "wolves", "drift", "nova", "iron", "peak", "chargers", "ace", "havoc", "pulse"],
      { forge: "pending", iron: "pending" },
    ),
    groups: brGroups("ff", ["Bermuda", "Purgatory", "Kalahari"], "2026-12-12", "upcoming"),
    media: media("terai-fire-cup", "Free Fire"),
    updates: updates("terai-fire-cup", [
      {
        title: "Registrations Open",
        date: "2026-11-10",
        tag: "Registration",
        body: "Sixteen squad slots. Registration closes on 6 December.",
      },
      {
        title: "Match Schedule Released",
        date: "2026-11-28",
        tag: "Schedule",
        body: "Three groups, three matches. Room IDs are on the schedule tab. Passwords go to confirmed captains.",
      },
    ]),
  },
  {
    slug: "himalayan-kickoff",
    title: "Himalayan Kickoff",
    game: "efootball",
    format: "bracket",
    formatLabel: "Single Elimination · 1v1",
    status: "registration-open",
    organizer: "Pokhara Weekend Circuit",
    prizePool: 150000,
    registrationFee: 800,
    registrationOpens: "2026-11-25",
    registrationDeadline: "2026-12-22",
    startDate: "2027-01-03",
    endDate: "2027-01-04",
    teamLimit: 16,
    region: "Nepal",
    regions: ["Gandaki", "Bagmati"],
    featured: true,
    description:
      "A 1v1 eFootball championship. Sixteen entrants, single elimination from the round of 16. Matches are first to a two-goal margin or 12 in-game minutes, whichever the match card states.",
    contactEmail: "kickoff@khurukshetra.com",
    prizes: [
      { place: "Champion", reward: "Winner", amount: 80000 },
      { place: "Runner-up", reward: "Finalist", amount: 40000 },
      { place: "Semi-finalists", reward: "Shared", amount: 30000 },
    ],
    rules: buildRules("eFootball", "bracket"),
    teams: lineup(
      ["kings", "pulse", "legion", "blaze", "wolves", "drift", "chargers", "nova", "havoc", "royals", "everest", "ace", "jets", "forge", "iron", "peak"],
      { drift: "pending", forge: "pending" },
    ),
    bracket: [
      pairRound("Round of 16", efootballField),
      pairRound("Quarter Finals", ["TBD", "TBD", "TBD", "TBD", "TBD", "TBD", "TBD", "TBD"]),
      pairRound("Semi Finals", ["TBD", "TBD", "TBD", "TBD"]),
      pairRound("Finals", ["TBD", "TBD"]),
    ],
    media: media("himalayan-kickoff", "eFootball"),
    updates: updates("himalayan-kickoff", [
      {
        title: "Registrations Open",
        date: "2026-11-25",
        tag: "Registration",
        body: "Sixteen 1v1 slots. The bracket pairs are shown in registration order and lock when the deadline passes.",
      },
    ]),
  },
  {
    slug: "iron-fist-nepal",
    title: "Iron Fist Nepal",
    game: "tekken",
    format: "bracket",
    formatLabel: "Single Elimination · First to 2",
    status: "ongoing",
    organizer: "Khurukshetra Fighting Desk",
    prizePool: 80000,
    registrationFee: 500,
    registrationOpens: "2026-10-01",
    registrationDeadline: "2026-11-20",
    startDate: "2026-12-03",
    endDate: "2026-12-06",
    teamLimit: 8,
    region: "Nepal",
    regions: ["Bagmati"],
    featured: true,
    description:
      "An eight-player Tekken bracket at a Kathmandu station row. Sets are first to two. Quarter-finals are done, one semi-final is confirmed, and the last semi-final is on station now.",
    contactEmail: "ironfist@khurukshetra.com",
    prizes: [
      { place: "Champion", reward: "Winner", amount: 40000 },
      { place: "Runner-up", reward: "Finalist", amount: 20000 },
      { place: "Semi-finalists", reward: "Shared", amount: 20000 },
    ],
    rules: buildRules("Tekken", "bracket"),
    teams: lineup(
      ["kings", "pulse", "legion", "blaze", "wolves", "drift", "chargers", "nova"],
      { kings: "checked-in", pulse: "checked-in", legion: "checked-in", blaze: "checked-in", wolves: "checked-in", drift: "checked-in", chargers: "checked-in", nova: "checked-in" },
    ),
    bracket: [
      {
        name: "Quarter Finals",
        matches: [
          { id: "tk-qf-1", teamA: "Kathmandu Kings", teamB: "Pokhara Pulse", scoreA: "2", scoreB: "0", winner: "Kathmandu Kings" },
          { id: "tk-qf-2", teamA: "Lalitpur Legion", teamB: "Butwal Blaze", scoreA: "2", scoreB: "1", winner: "Lalitpur Legion" },
          { id: "tk-qf-3", teamA: "Biratnagar Wolves", teamB: "Dharan Drift", scoreA: "1", scoreB: "2", winner: "Dharan Drift" },
          { id: "tk-qf-4", teamA: "Chitwan Chargers", teamB: "Nepalgunj Nova", scoreA: "2", scoreB: "0", winner: "Chitwan Chargers" },
        ],
      },
      {
        name: "Semi Finals",
        matches: [
          { id: "tk-sf-1", teamA: "Kathmandu Kings", teamB: "Lalitpur Legion", scoreA: "2", scoreB: "1", winner: "Kathmandu Kings" },
          { id: "tk-sf-2", teamA: "Dharan Drift", teamB: "Chitwan Chargers", scoreA: "1", scoreB: "1" },
        ],
      },
      {
        name: "Finals",
        matches: [{ id: "tk-f-1", teamA: "Kathmandu Kings", teamB: "TBD" }],
      },
    ],
    media: media("iron-fist-nepal", "Tekken"),
    updates: updates("iron-fist-nepal", [
      {
        title: "Registrations Open",
        date: "2026-10-01",
        tag: "Registration",
        body: "Eight stations. Entry closed when the bracket filled.",
      },
      {
        title: "Match Schedule Released",
        date: "2026-11-22",
        tag: "Schedule",
        body: "Quarter-finals on 3 December, semis on 5 December, final on 6 December.",
      },
      {
        title: "Rooms Published",
        date: "2026-12-03",
        tag: "Schedule",
        body: "Station numbers are on the bracket cards. Players check in 20 minutes before their set.",
      },
    ]),
  },
  {
    slug: "valley-vanguard-open",
    title: "Valley Vanguard Open",
    game: "valorant",
    format: "bracket",
    formatLabel: "Single Elimination · 5v5",
    status: "registration-closed",
    organizer: "Valley Vanguard",
    prizePool: 750000,
    registrationFee: 5000,
    registrationOpens: "2026-10-15",
    registrationDeadline: "2026-11-28",
    startDate: "2026-12-18",
    endDate: "2026-12-20",
    teamLimit: 8,
    region: "Nepal",
    regions: ["Bagmati", "Gandaki"],
    description:
      "A closed eight-team Valorant open. Registration is shut and the bracket is drawn. Maps are vetoed in the order on the match card. The first gun round has not been played.",
    contactEmail: "vanguard@khurukshetra.com",
    prizes: [
      { place: "1st", reward: "Champions", amount: 400000 },
      { place: "2nd", reward: "Finalists", amount: 180000 },
      { place: "3rd", reward: "Semi-finalists", amount: 100000 },
      { place: "MVP", reward: "Finals MVP", amount: 70000 },
    ],
    rules: buildRules("Valorant", "bracket"),
    teams: lineup(
      ["kings", "legion", "protocol", "royals", "pulse", "everest", "circuit", "tempo"],
      { kings: "checked-in", legion: "checked-in", protocol: "checked-in", royals: "checked-in", pulse: "checked-in", everest: "checked-in", circuit: "checked-in", tempo: "checked-in" },
    ),
    bracket: [
      pairRound("Quarter Finals", [
        "Kathmandu Kings",
        "Thimphu Tempo",
        "Lalitpur Legion",
        "Siliguri Circuit",
        "Pulchowk Protocol",
        "Everest Unit",
        "Bhaktapur Royals",
        "Pokhara Pulse",
      ]),
      pairRound("Semi Finals", ["TBD", "TBD", "TBD", "TBD"]),
      pairRound("Finals", ["TBD", "TBD"]),
    ],
    media: media("valley-vanguard-open", "Valorant"),
    updates: updates("valley-vanguard-open", [
      {
        title: "Registrations Open",
        date: "2026-10-15",
        tag: "Registration",
        body: "Eight team slots for a 5v5 single-elimination open.",
      },
      {
        title: "Match Schedule Released",
        date: "2026-11-29",
        tag: "Schedule",
        body: "Quarter-finals on 18 December, semis on 19 December, final on 20 December.",
      },
    ]),
  },
  {
    slug: "codename-arena",
    title: "Codename Arena",
    game: "cod-mobile",
    format: "battle-royale",
    formatLabel: "Battle Royale · Squads",
    status: "completed",
    organizer: "Khurukshetra",
    prizePool: 320000,
    registrationFee: 1500,
    registrationOpens: "2026-10-05",
    registrationDeadline: "2026-10-28",
    startDate: "2026-11-08",
    endDate: "2026-11-09",
    teamLimit: 16,
    region: "Nepal",
    regions: ["Nepal"],
    description:
      "A completed COD Mobile squad weekend. Three championship matches used the published placement table plus one point per elimination. The combined leaderboard is final.",
    contactEmail: "arena@khurukshetra.com",
    prizes: [
      { place: "1st", reward: "Champions", amount: 150000 },
      { place: "2nd", reward: "Finalists", amount: 80000 },
      { place: "3rd", reward: "Podium", amount: 50000 },
      { place: "4th", reward: "Final lobby", amount: 40000 },
    ],
    rules: buildRules("COD Mobile", "battle-royale"),
    teams: lineup(
      ["kings", "pulse", "legion", "blaze", "wolves", "chargers", "nova", "everest", "riot"],
      { riot: "disqualified", kings: "checked-in", pulse: "checked-in" },
    ),
    groups: brGroups("codm", ["Isolated", "Blackout", "Alcatraz"], "2026-11-08", "completed"),
    leaderboard: codLeaderboard,
    placements: codLeaderboard.slice(0, 4).map((row) => ({
      place: ["Champion", "Runner-up", "Third", "Fourth"][row.rank - 1] ?? `${row.rank}`,
      teamId: row.teamId,
    })),
    media: media("codename-arena", "COD Mobile"),
    updates: updates("codename-arena", [
      {
        title: "Registrations Open",
        date: "2026-10-05",
        tag: "Registration",
        body: "Squad registration for the November championship weekend.",
      },
      {
        title: "Match Schedule Released",
        date: "2026-10-30",
        tag: "Schedule",
        body: "Group times and maps posted for both days.",
      },
      {
        title: "Rooms Published",
        date: "2026-11-08",
        tag: "Schedule",
        body: "Championship room IDs went to confirmed captains 30 minutes before Match 1.",
      },
      {
        title: "Results Published",
        date: "2026-11-09",
        tag: "Results",
        body: "The combined leaderboard is final. Kathmandu Kings lead on placement and eliminations.",
      },
      {
        title: "Prize Distribution Completed",
        date: "2026-11-16",
        tag: "Prizes",
        body: "Champion, runner-up, third, and fourth payments were sent to the roster names on file.",
      },
    ]),
  },
  {
    slug: "checkmate-series",
    title: "Checkmate Series",
    game: "chess",
    format: "round-robin",
    formatLabel: "Round Robin · Classical",
    status: "completed",
    organizer: "Kathmandu Chess Circle",
    prizePool: 60000,
    registrationFee: 400,
    registrationOpens: "2026-10-20",
    registrationDeadline: "2026-11-08",
    startDate: "2026-11-15",
    endDate: "2026-11-16",
    teamLimit: 6,
    region: "Nepal",
    regions: ["Bagmati"],
    description:
      "A six-player classical round robin. Time control is 15 minutes plus a 10-second increment. The table is ordered by points, then wins. Lalitpur Legion and Biratnagar Wolves finish level on 10.",
    contactEmail: "checkmate@khurukshetra.com",
    prizes: [
      { place: "1st", reward: "Shared lead", amount: 30000 },
      { place: "2nd", reward: "Shared lead", amount: 18000 },
      { place: "3rd", reward: "Third place", amount: 12000 },
    ],
    rules: buildRules("Chess", "round-robin"),
    teams: lineup(["kings", "pulse", "legion", "blaze", "wolves", "drift"], {
      kings: "checked-in",
      pulse: "checked-in",
      legion: "checked-in",
      blaze: "checked-in",
      wolves: "checked-in",
      drift: "checked-in",
    }),
    groups: chessGroups,
    standings: chessStandings,
    placements: [
      { place: "Joint lead", teamId: "legion" },
      { place: "Joint lead", teamId: "wolves" },
    ],
    media: media("checkmate-series", "Chess"),
    updates: updates("checkmate-series", [
      {
        title: "Registrations Open",
        date: "2026-10-20",
        tag: "Registration",
        body: "Six classical seats. The field closed full.",
      },
      {
        title: "Match Schedule Released",
        date: "2026-11-09",
        tag: "Schedule",
        body: "Five rounds across two days. Boards and pairings are on the schedule tab.",
      },
      {
        title: "Results Published",
        date: "2026-11-16",
        tag: "Results",
        body: "The table is final. Points, wins, and draws match the published boards.",
      },
      {
        title: "Prize Distribution Completed",
        date: "2026-11-20",
        tag: "Prizes",
        body: "Prize transfers for the top of the table were confirmed with the circle.",
      },
    ]),
  },
];

export function getTournament(slug: string) {
  return tournaments.find((tournament) => tournament.slug === slug);
}

export function getFeaturedTournaments() {
  return tournaments.filter((tournament) => tournament.featured);
}

export const tournamentTabs = [
  { value: "overview", label: "Overview" },
  { value: "rules", label: "Rules" },
  { value: "participants", label: "Participants" },
  { value: "schedule", label: "Schedule" },
  { value: "results", label: "Results" },
  { value: "media", label: "Media" },
  { value: "updates", label: "Updates" },
] as const;

export type TournamentTab = (typeof tournamentTabs)[number]["value"];

export function isTournamentTab(value: string | undefined): value is TournamentTab {
  return tournamentTabs.some((tab) => tab.value === value);
}
