"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TournamentCard } from "@/components/tournaments/tournament-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { games } from "@/lib/data/games";
import { statusOrder } from "@/lib/data/content";
import { formatNpr } from "@/lib/format";
import { formatFilterLabel, formatOptions, matchesFormatFilter, statusLabel } from "@/lib/labels";
import { fieldClass } from "@/lib/styles";
import type { GameId, Tournament, TournamentFormat, TournamentStatus } from "@/lib/types";

const prizeMax = 1000000;

export function TournamentExplorer({
  tournaments,
  initialGame = "all",
}: {
  tournaments: Tournament[];
  initialGame?: string;
}) {
  const [query, setQuery] = useState("");
  const [game, setGame] = useState<GameId | "all">(
    games.some((item) => item.id === initialGame) ? (initialGame as GameId) : "all",
  );
  const [format, setFormat] = useState<TournamentFormat | "all">("all");
  const [status, setStatus] = useState<TournamentStatus | "all">("all");
  const [range, setRange] = useState([0, prizeMax]);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tournaments
      .filter((tournament) => {
        const gameName = games.find((item) => item.id === tournament.game)?.name ?? "";
        const haystack = `${tournament.title} ${tournament.organizer} ${gameName}`.toLowerCase();
        if (needle && !haystack.includes(needle)) return false;
        if (game !== "all" && tournament.game !== game) return false;
        if (!matchesFormatFilter(format, tournament.format)) return false;
        if (status !== "all" && tournament.status !== status) return false;
        if (tournament.prizePool < range[0] || tournament.prizePool > range[1]) return false;
        return true;
      })
      .sort(
        (a, b) =>
          statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) || a.startDate.localeCompare(b.startDate),
      );
  }, [format, game, query, range, status, tournaments]);

  const filtersActive = query || game !== "all" || format !== "all" || status !== "all" || range[0] !== 0 || range[1] !== prizeMax;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-zinc-400">
          {results.length} tournament{results.length === 1 ? "" : "s"}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {filtersActive ? (
            <button
              type="button"
              className="text-sm text-red-400 hover:text-white"
              onClick={() => {
                setQuery("");
                setGame("all");
                setFormat("all");
                setStatus("all");
                setRange([0, prizeMax]);
              }}
            >
              Clear filters
            </button>
          ) : null}
          <Button
            type="button"
            variant={filtersOpen ? "secondary" : "outline"}
            aria-expanded={filtersOpen}
            aria-controls="tournament-filters"
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <SlidersHorizontal className="size-4" />
            {filtersOpen ? "Hide filters" : "Filter"}
          </Button>
        </div>
      </div>

      {filtersOpen ? (
      <form id="tournament-filters" className="grid gap-4 rounded-2xl bg-white/[0.03] p-4 ring-1 ring-white/10 sm:p-5 lg:grid-cols-4" onSubmit={(event) => event.preventDefault()}>
        <div className="space-y-2 lg:col-span-4">
          <Label htmlFor="tournament-search">Search tournament</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-zinc-400" />
            <Input
              id="tournament-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, game, or organizer"
              className={`${fieldClass} pl-9`}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="game-filter">Game type</Label>
          <Select value={game} onValueChange={(value) => setGame(value as GameId | "all")}>
            <SelectTrigger id="game-filter" className={`${fieldClass} w-full`}>
              <SelectValue placeholder="All games" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All games</SelectItem>
              {games.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="format-filter">Tournament format</Label>
          <Select value={format} onValueChange={(value) => setFormat(value as TournamentFormat | "all")}>
            <SelectTrigger id="format-filter" className={`${fieldClass} w-full`}>
              <SelectValue placeholder="All formats" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">All formats</SelectItem>
              {formatOptions.map((value) => (
                <SelectItem key={value} value={value}>
                  {formatFilterLabel[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="status-filter">Registration status</Label>
          <Select value={status} onValueChange={(value) => setStatus(value as TournamentStatus | "all")}>
            <SelectTrigger id="status-filter" className={`${fieldClass} w-full`}>
              <SelectValue placeholder="Any status" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">Any status</SelectItem>
              {Object.entries(statusLabel).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-3 lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="prize-filter">Prize pool range</Label>
            <p className="text-xs text-zinc-300">
              {formatNpr(range[0])} – {formatNpr(range[1])}
            </p>
          </div>
          <Slider
            id="prize-filter"
            min={0}
            max={prizeMax}
            step={10000}
            value={range}
            onValueChange={setRange}
            aria-label="Prize pool range"
          />
        </div>
      </form>
      ) : null}

      {results.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {results.map((tournament) => (
            <TournamentCard key={tournament.slug} tournament={tournament} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-white/15 px-6 py-16 text-center">
          <p className="font-heading text-2xl text-white">No tournaments match those filters.</p>
          <p className="mt-2 text-sm text-zinc-400">Widen the prize range or clear a game filter.</p>
        </div>
      )}
    </div>
  );
}
