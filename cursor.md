# Khurukshetra handoff

Last updated: 2026-12-05. Branch: `Supabase`. Nothing from this work is committed. Do not commit unless asked.

Tournament status is derived in `lib/tournaments/status.ts` from Nepal's calendar date. It is not a manual choice. Open from registration open through the deadline, closing soon in the last 3 days, closed before the opening day and after the deadline, ongoing from the start date, completed after the end date. `listTournaments` and `findTournament` apply this on every read. The admin Overview form explains it and no longer has a status dropdown. Admin registration cards, public tournament cards, and the public event header show the closing date with that status. The public event header has a Share button to the right of Register. It opens the device share sheet so the link can go to any app. If the browser has no share sheet, the button copies the link. The shared address is the site the visitor is on. Page metadata uses `APP_BASE_URL` when that is a public address, otherwise the Vercel hostname, so a `vercel.app` deployment can be checked before a domain is purchased. The preview includes the title, dates, prize, and banner.

Update this file at the end of any turn that changes code: what changed, which files, what is still open, and anything verified. Do not put secrets, `.env` values, or keys in here.

Postgres changes go in `supabase/migrations/YYYYMMDDHHMMSS_name.sql`. The app cannot run DDL. Say in this file when a script still needs to be pasted into the Supabase SQL Editor.

## What this is

Esports tournament site at `d:\Websites\KhelNepal`. Package name `khurukshetra`. Public site plus an admin desk with no login. Admin routes are noindex.

Stack: Next.js 15.5 App Router, Turbopack, React 19, TypeScript, Tailwind v4, shadcn (radix-nova), lucide-react, sonner, Zod 4. Forced dark theme. Public theme is red/black. Bracket and battleground boards use an orange/amber broadcast look.

Dev: `npm run dev`. More than one server may be running. The browser checks for the tournament workspace used `http://localhost:3002`. Confirm the port in the terminal that is actually serving before testing.

Type check: `npx tsc --noEmit`. UI changes must be exercised in the browser before they are called done. PowerShell breaks complex `node -e` quotes; write a temp `.mjs` and delete it.

## Data

Supabase via the server-only service role in `lib/supabase/server.ts`. Env names: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`. RLS is on and there are no public policies. The service role cannot run DDL. The user runs SQL in the Supabase SQL Editor. A missing table is `error.code === "PGRST205"` or a schema-cache message.

- `supabase/migrations/20261204100000_core.sql`: `contact_messages`, `registrations`, `tournaments`. Already live. Safe to run again. Nothing new to paste.
- `supabase/migrations/20261205120000_battleground.sql`: stages, groups, group teams, scoring rules, settings, matches, match results. Already run. Tables exist.
- `supabase/migrations/20261205143000_battleground_match_schedule.sql`: adds `match_date`, `match_time`, and `room_id` to `battleground_matches`. The Lobbies page for Terai Fire Cup now shows the date, time, and room fields, so this script has been applied.
- `supabase/migrations/20261205190000_live_streams.sql`: creates `live_streams` for tournament and match streams. This still needs to be pasted into the Supabase SQL Editor before the Live Stream admin controls can save data.
- `tournaments.payload` holds the whole event, including overview, rules, participants, schedule, results, media, and updates. No extra columns. Marker row `_catalog`. Tournament id is the slug. Store: `lib/tournaments/store.ts`. First read seeds missing events from `lib/data/tournaments.ts`.
- `registrations`: `id`, `tournament_slug`, `team_name`, `captain`, `email`, `phone`, `created_at`, and `transaction_id` from `supabase/migrations/20261205160000_registration_transaction.sql`. A test insert stored a transaction ID, so that column is live. Approval is still a team inside the payload (`id` `reg-<registration id>`), not a column on this table.
- Tournament entry type and squad size live in `tournaments.payload` as `teamType` and `teamSize`. Registration player names and in-game IDs are stored in `registrations.members` JSONB. The payment checkout migration also creates this roster column for fresh installs.
- `payment_settings` stores the enabled payment methods and their account/QR details. Registration logos are public R2 images; payment proof screenshots are stored in the private Supabase `registration-proofs` bucket, with short-lived signed URLs shown in admin review. Apply `supabase/migrations/20261205223000_payment_settings_checkout.sql` in the Supabase SQL Editor before using Payments or collecting checkout uploads.

Banners and media images go to Cloudflare R2 through `lib/r2.ts` and `POST /api/admin/banner` (multipart `file` + `slug`, returns `{ url }`). JPG, PNG, WEBP, GIF, 8 MB.

There is no anon key in the browser. Battleground realtime is an SSE bridge: `app/api/battleground/[slug]/live/route.ts` subscribes with the service role, and `hooks/use-battleground-live.ts` opens an `EventSource` then calls `router.refresh()`.

## Admin tournament workspace (latest)

The tournaments list no longer has Edit, View, or Delete on the row. Each row is clickable and opens `/admin/tournaments/[slug]`. Delete and "View page" live on that page.

Section buttons: Overview, Rules, Participants, Schedule, Results, Media, Updates. Query is `?section=`. Saves go through `app/admin/tournaments/section-actions.ts` (`saveSectionAction` plus approve, remove, status, and fill-bracket). Zod is in `lib/tournaments/sections.ts`. Editors are in `components/admin/sections/`.

- Overview: existing `TournamentForm` plus a prize breakdown. Changing game or format replaces custom rules with the standard set from `lib/data/rules.ts`. Sponsor names and logo URLs/uploads are stored in `tournaments.payload` and shown on the public Overview only when present; no schema migration is needed.
- Rules: six text areas, one rule per line.
- Participants: registrations for this slug, with Approve. Approval writes `Team { id: "reg-<registration id>", status: "confirmed", country: "Nepal" }` into `tournament.teams`. It stops at `teamLimit` and rejects a duplicate name. Status can be changed. Remove puts the registration back in the list and drops that team from standings.
- Registrations (`/admin/registrations`): each game card banner shows that tournament's banner image, or the shared game artwork when the event has no banner. The game table shows logo initials, team, tournament, submitted time, and team status. The row opens a wide detail with the captain, phone, email, transaction ID, large placeholder frames for the team logo and payment proof, and WhatsApp, SMS, and Email. The message follows the status. The status menu saves through `setRegistrationStatusAction`. Pending leaves an unapproved registration off the roster. Confirmed, checked in, or disqualified adds the team when it is not on the roster yet, or updates the status when it already is.
- Schedule: groups and matches (label, date, time, map, room id, status). Room ids are public.
- Results: battleground links to Scoring, Lobbies, and Standings. Bracket has "Fill bracket from participants" (this clears winners and scores), click-to-advance, and scores for matches whose both sides are real teams. Table formats get played, wins, losses, draws, and points.
- Media: `MediaItem.url` is optional. Photos and posters upload through the banner route with slug `<slug>-media`, or a link can be pasted. The public Media tab renders images and plays video links in a dialog. `lib/media-embed.ts` converts YouTube, Vimeo, and Twitch links to player URLs, uses native playback for direct video files, and embeds other valid URLs.
- Updates: title, date, tag, body. Newest date first.

Public pages read the same payload. Standings names come from `tournament.teams`, then `clubName`. Empty media and updates have a short empty line.

Checked in the browser on a temporary event named ZZ Section Check, then deleted that event and its three registrations. Real tournaments were not edited for the test. `npx tsc --noEmit` passed after the cleanup.

## Battleground scoring

Game-agnostic. Format `battleground` (legacy `battle-royale` counts as the same via `isBattlegroundFormat` in `lib/labels.ts`). Other formats: `bracket`, `league`, `round-robin`, `swiss`.

Structure: tournament, stages, groups/lobbies, matches, match results. Placement points and points per kill are stored per tournament in `battleground_scoring_rules` and `battleground_settings`. Results store the computed points at save time. A later rule change does not rescore old matches until they are saved again.

Match entry: position and kills, unique finishing positions, scoreboard sorted by total then kills. Standings: matches played, placement points, kills, kill points, total, wins. Tie-break: total, kills, wins, best last match.

Admin: `/admin/tournaments/[slug]/battleground` (lobbies), `/scoring`, `/standings`, `/matches/[matchId]`. Public results use `components/battleground/public-board.tsx` when the board is ready and at least one match is posted. The Live pill was confirmed. Posting a match and watching the public board update live was not fully checked.

Lobbies (`/admin/tournaments/[slug]/battleground`) and the Participants section of a battleground event both have **Assign teams to a group**. The action is `assignTeamsToGroup` in `app/admin/battleground/actions.ts`. The admin selects two or more teams and either picks an existing group or types a stage and group name. `unverifiedTeamIds` in `lib/battleground/assign-group.ts` runs before anything is written. A team counts as verified only when its status is `confirmed` or `checked-in`. If any selected id is missing, pending, or disqualified, the whole assignment is refused and no group is created. A team can be in one group only. Names already placed are hidden from the assign checkboxes on Participants and Lobbies. The server rejects a second placement as well. A match can be scheduled after the group has at least two teams. `placeableEntrants` uses the same verified list. `listEntrants` is every team on the tournament, used for names.

The public Participants tab does not list groups as cards. The team table has a Group column, and a **Filter** button opens the group choices. Choosing a group shows only those teams. The public Schedule tab lists the group's matches only. Admin Participants and Lobbies list each group and its members. **Remove from group** asks for confirmation, then `removeTeamFromGroup` deletes that `battleground_group_teams` row. The team stays registered. **Remove registration** is the separate action that takes a team off the tournament.

## Bracket

`lib/tournaments/bracket.ts`: `buildBracket`, `ensureBracket`, `applyWinner`. `ensureBracket` keeps an existing bracket of the same size, so later approvals do not refill round one. The public and admin view is `components/tournaments/world-cup-bracket.tsx`: left half, right half, final in the center, trophy, runner-up, logo slots that show initials until team pictures exist. Winning score is green on every completed match. Prize lines whose place contains "Champion" or "Runner" show on the banner.

Results dashboard is `resultsFormat`: `table` or `bracket`, chosen on the Overview form. A battleground event never falls through to the bracket view.

## Still open

- Team logos and tags. The user said pictures come later. Placeholders are initials and a derived 3-letter tag.
- Bracket scores cannot be edited from the public schedule view. Admin scores are on the Results section.
- Round-robin podium still resolves names through the static club list when `placements` is set. There is no placements editor.
- Media upload through the file picker was not clicked. A pasted image link was saved and the public tab loaded it.
- Live streams: YouTube, Facebook Gaming, Twitch, Kick, and Trovo URL parsing, admin controls on tournament and match pages, and live-only public players are in place. `npx tsc --noEmit` passed. Apply `20261205190000_live_streams.sql` in Supabase before use. Browser playback was not tested against a configured live stream.
- Tournament admin workspace copy and spacing were tightened. Section tabs now scroll horizontally on narrow screens, and the admin shell stacks cleanly on tablet and mobile. `npx tsc --noEmit` passed for the current workspace.
- Event details fields share one compact size. The banner control is an Upload image button beside a single-line link that clips a long URL. Title, slug, game, format, dates, fees, and the other properties line up at 40px. The description box stays between 6.5rem and 12rem. Checked on Checkmate Series in the browser. No tournament data was changed.
- Tournament forms now use a centered 1040px content width and 1200px outer card; banner preview is a compact side panel on desktop and stacks on mobile. Admin cards containing forms are capped at 1280px.
- Home tournament registration section now shows up to four featured tournaments and a centered “Explore tournaments” button linking to `/tournaments`.
- Tournament explorer search, game, format, status, and prize controls now start collapsed and open from the Filter button. Result count and clear action stay visible.
- Admin tournaments list now renders each tournament as its own responsive card with game, status, start date, team count, and home-page visibility, linking to its workspace.
- Reduced admin tournament cards to a 250px minimum grid width with tighter padding, metadata spacing, and typography.
- Admin tournament cards now include a cropped tournament banner thumbnail, falling back to a game-color tile with the game mark.
- Public tournament cards use the uploaded tournament banner, or a per-game crop from the existing game art montage; chess uses a board-themed fallback.
- Tournament video embedding was added in `components/tournaments/media-panel.tsx` and `lib/media-embed.ts`. TypeScript check passed. Browser playback was not exercised.
- The Approve button on `/admin/registrations` was seen but not clicked. Approve inside the tournament Participants section was clicked and worked.
- Do not leave test events in the database. The ZZ Section Check event and its registrations were removed.
- Tournament creation and Overview now configure Solo, Duo, or Squad; Squad allows 3–8 players (default 4). Registration asks for the matching player names and in-game IDs, plus team name for Duo/Squad. Rosters are reviewed in admin and carried to approved participants. TypeScript check passed. Apply `20261205220000_registration_rosters.sql` before using registration; no database changes were applied from the app.
- The public tournament explorer displays four cards per row at `xl` widths, two at tablet widths, and one on mobile. Browser visual check could not complete because the local browser connection expired and the sandbox blocked localhost sockets; TypeScript still passes.
- The home page “What We Deliver” section now has eight cards, including Live Stream Coverage and Flexible Entry Types. It uses a compact four-column desktop grid, two columns on smaller screens, and one on phones, with reduced card padding, icons, headings, and body text. TypeScript and `git diff --check` passed.
- Admin now has a Payments sidebar page for enabling Bank transfer, Khalti, eSewa, and Connect IPS and editing account name/number, bank name for transfers, and QR URL or upload. Public registration checkout displays enabled payment instructions and collects method, transaction ID, private payment screenshot, and optional team/player logo. Admin registration details show the payment method and images; approved teams retain the public logo. Apply `20261205223000_payment_settings_checkout.sql` in Supabase before using it.
- Tournament Participants now shows approved participants and group tools only. New and pending entries are managed in the dedicated `/admin/registrations` page. Removing an approved participant keeps their original entry in that inbox.

## Administrator authentication and Super Admin dashboard

`/login` uses Google OAuth. An account is admitted only when Google returns a verified email and it matches an active row in `admin_users`; the configured `SUPER_ADMIN_EMAILS` are bootstrap Super Admins. Session cookies are signed with `ADMIN_AUTH_SECRET`, HttpOnly, and seven days long. The admin layout checks the session and active role from Supabase; server actions and admin upload routes repeat authorization checks. Ordinary Admins use the existing dashboard and navigation. Super Admins see the platform dashboard and the Admin access section.

Super Admins can add a Google email as Admin or Super Admin, change roles, and disable accounts. An invited user binds their Google subject on first verified sign-in. Bootstrap Super Admins cannot be demoted or disabled in the UI, and at least one active Super Admin is preserved. The Super Admin dashboard shows tournament and registration counts, fee submissions grouped by payment method, recent registrations, and active admin accounts. Confirmed and checked-in registrations are shown as verified; pending fees are estimates, not a payout or bank balance. The overview avoids generating private payment-proof signed URLs.

Apply `supabase/migrations/20261205230000_admin_auth.sql` in Supabase, configure Google OAuth and the variables documented in `ADMIN_AUTH_SETUP.md`, then sign in at `/login`. The migration has not been applied by the app.

The regular Admin dashboard greeting now uses the authenticated Google profile name and a browser-local date, time, and time-of-day greeting. It refreshes once per minute instead of showing the former fixed Arjun/date text. Desktop and mobile site-header Login buttons link to `/login`.

The admin sidebar stays a vertical column. Dashboard, Tournaments, Registrations, Payments, and Super Admin access stack with Lucide icons. The signed-in Google photo, or initials, sits at the bottom above a red Sign out button. Sign out opens an in-page dialog; confirming submits the existing logout form and shows “Signing out…”. Stay signed in closes the dialog. Below 720px the same vertical list opens from the menu button.

Route changes show a red progress bar and a Loading, Opening Google, or Signing out label immediately. Tournament and admin cards also show Opening on the card that was clicked. Slow pages use skeleton placeholders in `app/loading.tsx`, `app/tournaments/loading.tsx`, `app/tournaments/[slug]/loading.tsx`, `app/admin/loading.tsx`, and `app/login/loading.tsx`. The home registration cards stream behind their own skeleton. Participants, results, and media panels load when that tab is opened.

The root `<html>` and `<body>` use `suppressHydrationWarning` so a browser grammar extension cannot throw a hydration overlay by adding `data-sapling-ai-detect-owner-grammar`. Continue with Google links to `/api/auth/google/start`, which redirects to Google. Opening one tournament reads that row only, and the catalog is cached for 30 seconds. Saving or deleting a tournament clears that cache. A tournament page loads its battleground board, live stream, and payment settings together. The home page can be reused for 60 seconds. Admin identity is looked up once per request. Unused packages `framer-motion`, `next-themes`, and `shadcn` were removed, along with unused home sections and unused UI primitives. `app/globals.css` no longer imports `shadcn/tailwind.css`. The dialog, select, tabs, slider, and accordion state variants live in that file.
