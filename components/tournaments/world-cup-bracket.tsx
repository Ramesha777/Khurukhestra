"use client";

import { createContext, useContext } from "react";
import { Trophy } from "lucide-react";
import { formatNpr } from "@/lib/format";
import { mainRounds, syncThirdPlace } from "@/lib/tournaments/bracket";
import type { BracketMatch, BracketRound, PrizeTier } from "@/lib/types";
import { cn } from "@/lib/utils";

function isOpenName(name: string) {
  return name !== "TBD" && name !== "Bye" && name.trim() !== "";
}

function loserOf(match: BracketMatch) {
  if (!match.winner) return undefined;
  const other = match.winner === match.teamA ? match.teamB : match.winner === match.teamB ? match.teamA : undefined;
  return other && isOpenName(other) ? other : undefined;
}

function prizeFor(prizes: PrizeTier[] | undefined, keys: string[]) {
  return prizes?.find((prize) => keys.some((key) => prize.place.toLowerCase().includes(key)));
}

function mark(name: string) {
  if (!isOpenName(name)) return "";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function matchCodes(rounds: BracketRound[]) {
  const codes = new Map<string, string>();
  let number = 1;
  for (const round of rounds.slice(0, -1)) {
    const mid = Math.ceil(round.matches.length / 2);
    for (const match of [...round.matches.slice(0, mid), ...round.matches.slice(mid)]) {
      codes.set(match.id, `M${number++}`);
    }
  }
  return codes;
}

const BracketLogos = createContext<Record<string, string>>({});

function LogoSlot({ name }: { name: string }) {
  const logo = useContext(BracketLogos)[name];
  if (logo && /^https?:\/\//i.test(logo)) {
    return <img src={logo} alt="" className="size-5 shrink-0 rounded-[4px] object-cover ring-1 ring-orange-400/40" />;
  }
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-[4px] bg-black/60 text-[8px] font-bold text-orange-100/80 ring-1 ring-orange-400/40" aria-hidden>
      {mark(name)}
    </span>
  );
}

function TeamRow({
  name,
  score,
  winner,
  pickable,
  pending,
  onPick,
}: {
  name: string;
  score?: string;
  winner: boolean;
  pickable: boolean;
  pending: boolean;
  onPick?: () => void;
}) {
  const className = "flex w-full min-w-0 items-center gap-1.5 px-1.5 py-1 text-left";
  const body = (
    <>
      <LogoSlot name={name} />
      <span className={cn("min-w-0 flex-1 truncate text-[11px]", isOpenName(name) ? "text-zinc-100" : "text-zinc-600")}>{name}</span>
      <span className={cn("w-4 shrink-0 text-right text-sm font-semibold tabular-nums", winner ? "text-emerald-400" : "text-zinc-200")}>{score ?? ""}</span>
    </>
  );
  if (!pickable) return <div className={className}>{body}</div>;
  return (
    <button type="button" className={cn(className, "hover:bg-white/[0.04]")} disabled={pending} onClick={onPick}>
      {body}
    </button>
  );
}

function MatchCard({
  match,
  code,
  pending,
  onPick,
}: {
  match: BracketMatch;
  code: string;
  pending: boolean;
  onPick?: (matchId: string, winner: string) => void;
}) {
  const completed = Boolean(match.winner);
  return (
    <article className="w-[168px] overflow-hidden rounded-md border border-orange-500/35 bg-gradient-to-b from-[#2a2118] to-[#120e0c] shadow-[0_0_0_1px_rgba(0,0,0,0.45)]">
      <header className="flex items-center justify-between px-1.5 pt-1">
        <p className="text-[9px] tracking-wide text-zinc-500">{code}</p>
        <p className={cn("text-[8px] font-bold tracking-[0.12em]", completed ? "text-emerald-400" : "text-zinc-500")}>{completed ? "COMPLETED" : "OPEN"}</p>
      </header>
      <TeamRow
        name={match.teamA}
        score={match.scoreA}
        winner={match.winner === match.teamA}
        pending={pending}
        pickable={Boolean(onPick) && isOpenName(match.teamA)}
        onPick={() => onPick?.(match.id, match.teamA)}
      />
      <TeamRow
        name={match.teamB}
        score={match.scoreB}
        winner={match.winner === match.teamB}
        pending={pending}
        pickable={Boolean(onPick) && isOpenName(match.teamB)}
        onPick={() => onPick?.(match.id, match.teamB)}
      />
    </article>
  );
}

function Elbow({ side, single }: { side: "left" | "right"; single: boolean }) {
  if (single) {
    return <div className={cn("h-px w-7 shrink-0 bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.85)]", side === "left" ? "-mr-3" : "-ml-3")} />;
  }
  const edge = side === "left" ? "right-0" : "left-0";
  return (
    <div className="relative w-4 shrink-0 self-stretch">
      <div className={cn("absolute top-[18%] bottom-[18%] w-px bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.85)]", edge)} />
      <div className={cn("absolute top-[18%] h-px w-3 bg-orange-500", edge)} />
      <div className={cn("absolute bottom-[18%] h-px w-3 bg-orange-500", edge)} />
      <div className={cn("absolute top-1/2 h-px w-3 -translate-y-px bg-orange-500", side === "left" ? "-right-3" : "-left-3")} />
    </div>
  );
}

function RoundColumn({
  name,
  matches,
  side,
  codes,
  pending,
  onPick,
}: {
  name: string;
  matches: BracketMatch[];
  side: "left" | "right";
  codes: Map<string, string>;
  pending: boolean;
  onPick?: (matchId: string, winner: string) => void;
}) {
  const size = Math.max(1, Math.ceil(matches.length / 2));
  const pairs = Array.from({ length: size }, (_, index) => matches.slice(index * 2, index * 2 + 2)).filter((pair) => pair.length);
  return (
    <section className="flex w-[196px] shrink-0 flex-col" aria-label={`${name} ${side}`}>
      <h3 className="mb-2 text-center text-[10px] font-semibold tracking-[0.16em] text-orange-100/80 uppercase">{name}</h3>
      <div className="flex flex-1 flex-col">
        {pairs.map((pair) => (
          <div key={pair.map((match) => match.id).join("-")} className="flex flex-1 items-center">
            <div className={cn("flex items-stretch", side === "right" && "flex-row-reverse")}>
              <div className="flex flex-col justify-center gap-2">
                {pair.map((match) => (
                  <MatchCard key={match.id} match={match} code={codes.get(match.id) ?? "M"} pending={pending} onPick={onPick} />
                ))}
              </div>
              <Elbow side={side} single={pair.length < 2} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ThirdMatch({
  match,
  pending,
  onPick,
}: {
  match: BracketMatch;
  pending: boolean;
  onPick?: (matchId: string, winner: string) => void;
}) {
  const decided = Boolean(match.winner);
  return (
    <article className="w-full rounded-lg border border-orange-700/80 bg-[#1c110c] px-2 py-2 shadow-[0_0_24px_-12px_rgba(194,65,12,0.9)]">
      <p className="text-center text-[10px] font-semibold tracking-[0.18em] text-orange-200 uppercase">Third place</p>
      <p className={cn("text-center text-[8px] font-bold tracking-[0.12em]", decided ? "text-orange-300" : "text-zinc-500")}>{decided ? "3RD DECIDED" : "SEMI LOSERS"}</p>
      <TeamRow
        name={match.teamA}
        score={match.scoreA}
        winner={match.winner === match.teamA}
        pending={pending}
        pickable={Boolean(onPick) && isOpenName(match.teamA) && isOpenName(match.teamB)}
        onPick={() => onPick?.(match.id, match.teamA)}
      />
      <TeamRow
        name={match.teamB}
        score={match.scoreB}
        winner={match.winner === match.teamB}
        pending={pending}
        pickable={Boolean(onPick) && isOpenName(match.teamA) && isOpenName(match.teamB)}
        onPick={() => onPick?.(match.id, match.teamB)}
      />
    </article>
  );
}

function GrandFinal({
  match,
  pending,
  onPick,
}: {
  match: BracketMatch;
  pending: boolean;
  onPick?: (matchId: string, winner: string) => void;
}) {
  return (
    <section className="flex w-full flex-col items-center justify-center" aria-label="Final">
      <article className="w-full rounded-lg border border-amber-300/80 bg-[#1a1208] px-3 py-3 text-center shadow-[0_0_36px_-8px_rgba(251,191,36,0.85)]">
        <Trophy className="mx-auto size-6 text-amber-300" aria-hidden />
        <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-amber-100 uppercase">Grand final</p>
        <div className="mt-3 space-y-2">
          <Finalist name={match.teamA} score={match.scoreA} winner={match.winner === match.teamA} pending={pending} pickable={Boolean(onPick) && isOpenName(match.teamA)} onPick={() => onPick?.(match.id, match.teamA)} />
          <p className="text-[10px] tracking-[0.2em] text-amber-200/70">VS</p>
          <Finalist name={match.teamB} score={match.scoreB} winner={match.winner === match.teamB} pending={pending} pickable={Boolean(onPick) && isOpenName(match.teamB)} onPick={() => onPick?.(match.id, match.teamB)} />
        </div>
      </article>
    </section>
  );
}

function PlaceCard({
  place,
  label,
  name,
  tone,
}: {
  place: string;
  label: string;
  name?: string;
  tone: "gold" | "silver" | "bronze";
}) {
  const toneClass = {
    gold: "border-amber-300/80 bg-amber-300/10 text-amber-50 min-h-28",
    silver: "border-zinc-300/40 bg-zinc-200/10 text-zinc-100 min-h-24",
    bronze: "border-orange-700/80 bg-orange-950/50 text-orange-50 min-h-24",
  }[tone];
  return (
    <div className={cn("flex flex-col items-center justify-end rounded-xl border px-2 py-3 text-center", toneClass)}>
      <p className="text-[10px] font-semibold tracking-[0.18em] uppercase">{place}</p>
      <p className="text-[10px] tracking-[0.12em] text-current/70 uppercase">{label}</p>
      <p className="mt-1 max-w-full truncate font-heading text-lg leading-tight">{name ?? "To be decided"}</p>
    </div>
  );
}

function Finalist({
  name,
  score,
  winner,
  pickable,
  pending,
  onPick,
}: {
  name: string;
  score?: string;
  winner: boolean;
  pickable: boolean;
  pending: boolean;
  onPick?: () => void;
}) {
  const body = (
    <>
      <LogoSlot name={name} />
      <span className="min-w-0 flex-1 truncate text-left text-xs text-amber-50">{name}</span>
      {score ? <span className={cn("text-sm font-semibold tabular-nums", winner ? "text-emerald-400" : "text-zinc-200")}>{score}</span> : null}
    </>
  );
  const className = "flex w-full items-center gap-2 rounded-md bg-black/30 px-2 py-1.5 ring-1 ring-amber-300/20";
  if (!pickable) return <div className={className}>{body}</div>;
  return (
    <button type="button" className={cn(className, "hover:bg-black/50")} disabled={pending} onClick={onPick}>
      {body}
    </button>
  );
}

export function WorldCupBracket({
  rounds,
  prizes,
  title,
  onPick,
  pending = false,
  logos = {},
}: {
  rounds: BracketRound[];
  prizes?: PrizeTier[];
  title?: string;
  onPick?: (matchId: string, winner: string) => void;
  pending?: boolean;
  logos?: Record<string, string>;
}) {
  const synced = syncThirdPlace(rounds);
  const bracket = mainRounds(synced);
  if (!bracket.length) return null;
  const sides = bracket.slice(0, -1);
  const finalMatch = bracket[bracket.length - 1]?.matches[0];
  const thirdMatch = synced.find((round) => round.name.toLowerCase().includes("third"))?.matches[0];
  const codes = matchCodes(bracket);
  const outside = Math.ceil((bracket[0]?.matches.length ?? 1) / 2);
  const champion = finalMatch?.winner && isOpenName(finalMatch.winner) ? finalMatch.winner : undefined;
  const runnerUp = finalMatch && champion ? loserOf(finalMatch) : undefined;
  const third = thirdMatch?.winner && isOpenName(thirdMatch.winner) ? thirdMatch.winner : undefined;
  const championPrize = prizeFor(prizes, ["champion", "1st", "winner"]);
  const runnerPrize = prizeFor(prizes, ["runner", "2nd", "finalist"]);
  const thirdPrize = prizeFor(prizes, ["third", "3rd", "bronze"]);

  return (
    <BracketLogos.Provider value={logos}>
    <div className="overflow-hidden rounded-2xl border border-orange-500/35 bg-[radial-gradient(ellipse_at_top,#3a2412_0%,#140e0b_42%,#07080c_78%)] shadow-[0_0_48px_-24px_rgba(249,115,22,0.9)]">
      <header className="flex flex-col items-center px-4 pt-4 pb-3 text-center">
        <span className="grid size-9 place-items-center rounded-full bg-amber-300/10 ring-1 ring-amber-300/50">
          <Trophy className="size-4 text-amber-300" aria-hidden />
        </span>
        {title ? <p className="mt-2 max-w-md truncate text-[11px] tracking-[0.18em] text-orange-100/70 uppercase">{title}</p> : null}
        <p className="font-heading text-2xl tracking-[0.28em] text-white">BRACKETS</p>
        <p className="mt-1 rounded-full border border-orange-400/30 px-3 py-0.5 text-[10px] tracking-[0.16em] text-orange-100/80 uppercase">Single elimination · 1st, 2nd, 3rd</p>
      </header>
      <div className="overflow-x-auto px-3 pb-2">
        <div className="flex min-w-max items-stretch gap-3" style={{ minHeight: Math.max(240, outside * 86) }}>
          {sides.map((round) => (
            <RoundColumn
              key={`left-${round.name}`}
              name={round.name}
              matches={round.matches.slice(0, Math.ceil(round.matches.length / 2))}
              side="left"
              codes={codes}
              pending={pending}
              onPick={onPick}
            />
          ))}
          {finalMatch ? (
            <section className="flex w-[220px] shrink-0 flex-col items-center justify-center gap-3 px-1" aria-label="Final and third place">
              <GrandFinal match={finalMatch} pending={pending} onPick={onPick} />
              {thirdMatch ? <ThirdMatch match={thirdMatch} pending={pending} onPick={onPick} /> : null}
            </section>
          ) : null}
          {[...sides].reverse().map((round) => (
            <RoundColumn
              key={`right-${round.name}`}
              name={round.name}
              matches={round.matches.slice(Math.ceil(round.matches.length / 2))}
              side="right"
              codes={codes}
              pending={pending}
              onPick={onPick}
            />
          ))}
        </div>
      </div>
      <div className="px-4 pt-2 pb-5">
        <div className="mx-auto grid max-w-xl grid-cols-3 items-end gap-2">
          <PlaceCard place="2nd" label="Runner-up" name={runnerUp} tone="silver" />
          <PlaceCard place="1st" label="Champion" name={champion} tone="gold" />
          <PlaceCard place="3rd" label="Third" name={third} tone="bronze" />
        </div>
        {championPrize || runnerPrize || thirdPrize ? (
          <p className="mt-3 text-center text-[11px] text-orange-100/70">
            {[
              championPrize ? `1st ${formatNpr(championPrize.amount)}` : "",
              runnerPrize ? `2nd ${formatNpr(runnerPrize.amount)}` : "",
              thirdPrize ? `3rd ${formatNpr(thirdPrize.amount)}` : "",
            ].filter(Boolean).join(" · ")}
          </p>
        ) : null}
      </div>
    </div>
    </BracketLogos.Provider>
  );
}
