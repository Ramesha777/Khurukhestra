import { getGame } from "@/lib/data/games";
import type { GameId, Tournament } from "@/lib/types";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "size-8 text-[9px]",
  md: "size-11 text-[11px]",
  lg: "size-14 text-xs",
};

export function GameMark({
  game,
  size = "md",
  className,
}: {
  game: GameId;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const meta = getGame(game);
  return (
    <span
      className={cn(
        "inline-grid place-items-center rounded-lg font-heading font-bold tracking-tight text-slate-950 shadow-[0_0_24px_-8px] shadow-black/40",
        sizes[size],
        className,
      )}
      style={{ backgroundColor: meta.accent, boxShadow: `0 0 28px -10px ${meta.accent}` }}
      aria-hidden
    >
      {meta.short.slice(0, 4)}
    </span>
  );
}

export function TournamentArt({
  tournament,
  className,
  compact = false,
  showCopy = true,
  priority = false,
}: {
  tournament: Tournament;
  className?: string;
  compact?: boolean;
  showCopy?: boolean;
  priority?: boolean;
}) {
  const game = getGame(tournament.game);

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        background: `linear-gradient(135deg, #090b12 0%, ${game.accent}55 48%, #121526 100%)`,
      }}
    >
      {tournament.bannerUrl ? (
        <>
          <img
            src={tournament.bannerUrl}
            alt=""
            decoding="async"
            fetchPriority={priority ? "high" : "auto"}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-[#07080c]/20 to-black/25" />
        </>
      ) : (
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            maskImage: "linear-gradient(90deg, transparent, black 30%, black 70%, transparent)",
          }}
        />
      )}
      {tournament.bannerUrl ? null : (
        <div className="absolute -right-8 -bottom-10 size-40 rounded-full blur-2xl" style={{ background: game.accent, opacity: 0.45 }} />
      )}
      {showCopy ? (
        <div className={cn("relative flex h-full items-end justify-between gap-3 p-4", compact && "p-3")}>
          <div>
            <p className="text-[11px] font-medium tracking-[0.18em] text-white/80 uppercase">{game.genre}</p>
            <p className={cn("font-heading font-semibold text-white", compact ? "text-lg" : "text-2xl")}>{game.name}</p>
          </div>
          <GameMark game={tournament.game} size={compact ? "sm" : "md"} />
        </div>
      ) : (
        <div className="absolute top-8 right-6 sm:top-10 sm:right-10">
          <GameMark game={tournament.game} size="lg" />
        </div>
      )}
    </div>
  );
}
