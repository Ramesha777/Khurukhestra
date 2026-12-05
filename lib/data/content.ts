import type { TournamentStatus } from "@/lib/types";

export const heroStats = [
  { id: "events", label: "Tournaments Hosted", value: 128, suffix: "+" },
  { id: "prize", label: "Prize Pool Distributed", value: 6250000, prefix: "NPR ", suffix: "+" },
  { id: "players", label: "Registered Players", value: 4860, suffix: "+" },
  { id: "winners", label: "Winning Teams", value: 312, suffix: "+" },
] as const;

export const whyChooseUs = [
  {
    title: "Professional Tournaments",
    body: "Well-structured events with a published brief, bracket, and match desk.",
    icon: "trophy",
  },
  {
    title: "Fair Gameplay",
    body: "Strict rules, timed disputes, and anti-cheat checks before a result is final.",
    icon: "scale",
  },
  {
    title: "Real-time Results",
    body: "Live scores, leaderboards, and updates as each match is confirmed.",
    icon: "activity",
  },
  {
    title: "Live Stream Coverage",
    body: "Watch tournament and match streams without leaving the platform.",
    icon: "radio",
  },
  {
    title: "Secure Registration",
    body: "Safe team entry. A slot is held when the fee and roster are confirmed.",
    icon: "lock",
  },
  {
    title: "Growing Community",
    body: "Campus sides, city squads, and a circuit that stays after prize night.",
    icon: "users",
  },
  {
    title: "Multi-game Support",
    body: "Tournaments for PUBG, Free Fire, eFootball, Tekken, and more.",
    icon: "gamepad",
  },
  {
    title: "Flexible Entry Types",
    body: "Run solo, duo, or squad events with the right roster details at signup.",
    icon: "users",
  },
] as const;

export const offerings = [
  {
    title: "Tournament Hosting",
    body: "Open a dated event, set the fee, and publish the path from registration to prize payout.",
    span: "lg:col-span-2",
  },
  {
    title: "Battle Royale Events",
    body: "Groups, rooms, and a points table built for multi-match nights.",
    span: "",
  },
  {
    title: "1v1 Championships",
    body: "Single-elimination brackets from the round of 16 through the final.",
    span: "",
  },
  {
    title: "League Management",
    body: "Round-robin fixtures with wins, draws, and a table that stays in order.",
    span: "",
  },
  {
    title: "Team Management",
    body: "Captains, rosters, and a status for every side that paid.",
    span: "",
  },
  {
    title: "Live Leaderboards",
    body: "Rank, placement points, and eliminations, with the match split underneath.",
    span: "lg:col-span-2",
  },
  {
    title: "Match Scheduling",
    body: "Dates, times, maps, and room IDs in the same card the players open.",
    span: "",
  },
  {
    title: "Tournament Analytics",
    body: "See who registered, who checked in, and how the prize pool is split.",
    span: "",
  },
] as const;

export const steps = [
  { step: "01", title: "Create Account", body: "Use the name and contact your captain will see on the roster." },
  { step: "02", title: "Create Team", body: "Name the side, tag, and captain on the tournament registration form." },
  { step: "03", title: "Join Tournament", body: "Choose an open event and hold a slot before the field fills." },
  { step: "04", title: "Pay Registration Fee", body: "Send the fee with your team name as the reference. Pending turns into confirmed." },
  { step: "05", title: "Compete", body: "Follow the schedule, join the published room, and play the format as written." },
  { step: "06", title: "Win Rewards", body: "Final standings are posted, then prizes move to the names on the roster." },
] as const;

export const partners = [
  { name: "Himal Youth Gaming", kind: "Community" },
  { name: "Pokhara LAN Collective", kind: "Community" },
  { name: "Nimbus Fiber", kind: "Sponsor" },
  { name: "Apex Gear", kind: "Sponsor" },
  { name: "Valley Pay", kind: "Sponsor" },
  { name: "Butwal Arcade Network", kind: "Community" },
  { name: "Frostbyte", kind: "Sponsor" },
  { name: "Orbit Mobile", kind: "Sponsor" },
  { name: "Campus Esports Forum", kind: "Community" },
  { name: "Summit Ledger", kind: "Sponsor" },
] as const;

export const testimonials = [
  {
    quote:
      "The bracket and the room card landed in the same place. We stopped rebuilding the weekend from five different chats.",
    name: "Sujan Maharjan",
    role: "Captain, Kathmandu Kings",
  },
  {
    quote:
      "Registration told us when the fee cleared and when the roster locked. The squad knew the rules before the first drop.",
    name: "Anisha KC",
    role: "Captain, Lalitpur Legion",
  },
  {
    quote:
      "We ran a campus qualifier for 32 teams. The schedule view kept groups, times, and room IDs aligned.",
    name: "Bikash Thapa",
    role: "Organizer, Butwal Arcade Network",
  },
] as const;

export const aboutStats = [
  { label: "Tournaments hosted", value: "128" },
  { label: "Prize money distributed", value: "NPR 62.5L" },
  { label: "Registered players", value: "4,860" },
  { label: "Active communities", value: "36" },
] as const;

export const values = [
  {
    title: "Fair Competition",
    body: "The same rulebook, the same clock, and a dispute path that does not depend on who is loudest.",
  },
  {
    title: "Community Growth",
    body: "Provincial squads and campus sides should be able to find a serious event without leaving the country.",
  },
  {
    title: "Transparency",
    body: "Fees, points, and prize splits stay on the tournament page, not in a private spreadsheet.",
  },
  {
    title: "Professional Tournament Standards",
    body: "Check-in times, published rooms, and a match desk that answers before the next lobby starts.",
  },
] as const;

export const timeline = [
  {
    year: "2023",
    title: "Cafe scrims",
    body: "Weekend lobbies in Kathmandu, run from a notebook and a group chat that kept outgrowing itself.",
  },
  {
    year: "2024",
    title: "First multi-game weekend",
    body: "Battle royale, a fighting bracket, and a small chess table shared one venue and one prize desk.",
  },
  {
    year: "2025",
    title: "Provincial qualifiers",
    body: "Pokhara, Butwal, and Biratnagar ran satellite events. Sponsors asked for a report, not a story.",
  },
  {
    year: "2026",
    title: "Khurukshetra opens",
    body: "Registration, schedules, and results moved onto one platform built for Nepal's circuit.",
  },
] as const;

export const team = [
  {
    name: "Aarya Shrestha",
    role: "Tournament Director",
    body: "Formats, seeding, and the final word when a dispute reaches the desk.",
  },
  {
    name: "Nabin Gurung",
    role: "Head of Competition",
    body: "Maps, lobbies, and the clock every group is playing against.",
  },
  {
    name: "Sneha Maharjan",
    role: "Community",
    body: "Captains, campus sides, and the Discord floor during match days.",
  },
  {
    name: "Rohan Karki",
    role: "Broadcast",
    body: "Observers, cameras, and the highlight cut that goes up after the final.",
  },
  {
    name: "Priya Tamang",
    role: "Partnerships",
    body: "Venues, sponsors, and prize money that arrives with a name attached.",
  },
] as const;

export const goals = [
  "Give every registered team a public schedule, a public result, and a public prize split.",
  "Host battle royale, 1v1, and league play without inventing a new process each weekend.",
  "Keep campus and provincial communities on the same circuit as the Kathmandu finals.",
  "Pay prizes against the roster that actually played, and show when that payment is done.",
] as const;

export const supportTopics = [
  "Tournament Support",
  "Payment Issues",
  "Partnership Requests",
  "Sponsorship Requests",
  "Technical Support",
] as const;

export const faqs = [
  {
    category: "Tournament Support",
    question: "How do I register a team?",
    answer:
      "Create the team, open a tournament with registration open, and submit the roster before the deadline. The slot is held once the fee reference is confirmed.",
  },
  {
    category: "Tournament Support",
    question: "Can I change the roster after I register?",
    answer:
      "Yes, until the registration deadline. After the lock, a substitute needs written approval from the match desk before the first match.",
  },
  {
    category: "Tournament Support",
    question: "Where are room IDs and match times posted?",
    answer:
      "On the tournament schedule tab. Room passwords go to confirmed captains closer to the match, usually in the captain channel.",
  },
  {
    category: "Payment Issues",
    question: "How should I pay the entry fee?",
    answer:
      "Use the bank or wallet details on the registration confirmation. Put the team name and tournament in the payment reference.",
  },
  {
    category: "Payment Issues",
    question: "When does a payment show as confirmed?",
    answer:
      "After the reference is matched, usually within one business day. The team status moves from pending to confirmed on the participants list.",
  },
  {
    category: "Payment Issues",
    question: "Are entry fees refundable?",
    answer:
      "Fees are refunded if Khurukshetra cancels the event. Missing check-in, a late roster, or a no-show is not refunded.",
  },
  {
    category: "Partnership Requests",
    question: "Can a campus or cafe host a qualifier?",
    answer:
      "Yes. Send a partnership request with the city, the game, the dates, and how many teams you can seat.",
  },
  {
    category: "Partnership Requests",
    question: "Do you provide referees for co-hosted events?",
    answer:
      "Listed Khurukshetra events include a match desk. Co-hosted qualifiers can request a desk lead when the format is agreed.",
  },
  {
    category: "Partnership Requests",
    question: "Which games can a partner event run?",
    answer:
      "PUBG Mobile, Free Fire, COD Mobile, eFootball, Tekken, Valorant, and Chess are the formats the desk currently operates.",
  },
  {
    category: "Sponsorship Requests",
    question: "What does a sponsor receive?",
    answer:
      "Logo placement on the event page, a broadcast mention, and a short report after prize distribution. The deck is shared on request.",
  },
  {
    category: "Sponsorship Requests",
    question: "Can a sponsor fund the prize pool directly?",
    answer:
      "Yes. The amount is added to the published pool and the updates tab records when distribution is complete.",
  },
  {
    category: "Sponsorship Requests",
    question: "How early should a sponsor confirm?",
    answer:
      "Two weeks before registration opens is enough for the name to appear on the public event page and the key art.",
  },
  {
    category: "Technical Support",
    question: "The form will not submit. What should I check?",
    answer:
      "Confirm the required fields and a valid email. If it still fails, write to hello@khurukshetra.com with a screenshot and the time.",
  },
  {
    category: "Technical Support",
    question: "Which devices is the site built for?",
    answer:
      "Current Chrome, Edge, Firefox, and Safari on phones, tablets, and desktops. The schedule and bracket scroll sideways on small screens.",
  },
  {
    category: "Technical Support",
    question: "I cannot see my team on the participants list.",
    answer:
      "Pending teams appear after the form is accepted. Confirmed status waits on the fee. Search by captain name if the team tag differs.",
  },
] as const;

export const platformRules = [
  {
    title: "Accounts",
    points: [
      "Use a real name on the account that files a roster. Prize payments follow that name.",
      "One person, one account. Shared logins are closed when the desk finds them.",
      "Captains are responsible for the players they add.",
    ],
  },
  {
    title: "Registration",
    points: [
      "A slot is not held by an unpaid form. Confirmation follows the fee reference.",
      "Players may join one roster per tournament.",
      "Khurukshetra can refuse a roster that breaks a game publisher's age or region rules.",
    ],
  },
  {
    title: "Match play",
    points: [
      "The schedule tab is the source of time, map, and room. Chat messages do not override it.",
      "Check in before the published window. Late sides can be forfeited after 10 minutes.",
      "Scores are official when the desk posts them, or when both captains confirm the same result.",
    ],
  },
  {
    title: "Conduct",
    points: [
      "No harassment, hate speech, or threats toward players, staff, or viewers.",
      "Match-fixing, collusion, and intentional feeding remove the team from the event and from prizes.",
      "Staff instructions during a live match are part of the rules.",
    ],
  },
  {
    title: "Fair play",
    points: [
      "Cheats, scripts, exploits, and account sharing are banned.",
      "The desk may request a replay or a device check before a result stands.",
      "A refused check is recorded as a forfeit.",
    ],
  },
  {
    title: "Prizes",
    points: [
      "Prize splits on the overview tab are the splits that get paid.",
      "Unclaimed prizes are held for 30 days after the results post, then returned to the season pool.",
      "Khurukshetra does not pay a roster that was disqualified.",
    ],
  },
] as const;

export const terms = [
  {
    title: "Using Khurukshetra",
    body: "Khurukshetra provides pages, forms, and published records for esports events. Creating a team or entering a tournament means you agree to these terms, the event rules, and the platform rules.",
  },
  {
    title: "Accounts and rosters",
    body: "You are responsible for the information on your roster and for keeping captain contact details current. We may suspend an account that impersonates another player, circumvents a lock, or is used to harass someone.",
  },
  {
    title: "Fees and prizes",
    body: "Entry fees are stated on the tournament before you register. A fee is refunded if we cancel the event. Prize amounts are the published splits. Payment is made to the legal details the captain submits, after results are confirmed.",
  },
  {
    title: "Event operations",
    body: "We may change a start time, a map, or a room when a technical fault or a venue issue requires it. Those changes are posted on the updates tab. Match-desk decisions on disputes follow the published rules.",
  },
  {
    title: "Acceptable use",
    body: "You may not use the site to cheat, to fix a match, to scrape private roster data, or to upload unlawful content through a form. We may remove content and cancel a registration that breaks these terms.",
  },
  {
    title: "Intellectual property",
    body: "Khurukshetra name, layout, and original copy belong to the platform. Game names are used to describe events and remain the property of their publishers. Do not copy the site design or our written rules for another commercial product.",
  },
  {
    title: "Liability",
    body: "The service is provided as an event platform. We are not liable for indirect losses, connection failures on a player's device, or publisher outages. Nothing in these terms limits liability that the law does not allow us to limit.",
  },
  {
    title: "Contact",
    body: "Questions about these terms can be sent to hello@khurukshetra.com or through the contact form. We may update this page; the date at the bottom is the version in force.",
  },
] as const;

export const privacy = [
  {
    title: "What we collect",
    body: "Forms collect your name, email, phone number, team details, and the message you send. Tournament registrations also store the roster names and the fee reference you provide.",
  },
  {
    title: "Why we collect it",
    body: "We use this information to run events, confirm fees, publish captain names on public participant lists, pay prizes, and reply to support, partnership, and sponsorship requests.",
  },
  {
    title: "What is public",
    body: "Team name, captain name, country, and competitive status can appear on a tournament page. Email addresses and phone numbers are not published. Payment references stay with the desk.",
  },
  {
    title: "How long we keep it",
    body: "Roster and result records are kept so standings and prize history stay accurate. Support messages are kept for as long as the inquiry needs, then deleted or archived.",
  },
  {
    title: "Sharing",
    body: "We share roster details with referees and, when a prize is sponsored, the confirmation that a team was paid. We do not sell personal information.",
  },
  {
    title: "Your requests",
    body: "You can ask for a correction or a deletion of a support message by emailing hello@khurukshetra.com. Result history for a completed event may be retained as a public sporting record, with personal contact details removed.",
  },
] as const;

export const statusOrder: TournamentStatus[] = [
  "registration-open",
  "closing-soon",
  "ongoing",
  "registration-closed",
  "completed",
];
