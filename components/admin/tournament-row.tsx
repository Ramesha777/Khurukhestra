import { PendingLink } from "@/components/pending-link";
import { CalendarDays, ChevronRight, Gamepad2, Users } from "lucide-react";
import { getGame } from "@/lib/data/games";
import type { GameId } from "@/lib/types";

export function TournamentRow({
  slug,
  title,
  note,
  game,
  gameId,
  bannerUrl,
  status,
  starts,
  teams,
  entryLabel,
}: {
  slug: string;
  title: string;
  note: string;
  game: string;
  gameId: GameId;
  bannerUrl?: string;
  status: string;
  starts: string;
  teams: string;
  entryLabel: string;
}) {
  const href = `/admin/tournaments/${slug}`;
  const gameInfo = getGame(gameId);

  return (
    <PendingLink href={href} className="admin-tournament-list-card group">
      <div className="admin-tournament-card-heading">
        <div className="admin-tournament-thumb" style={{ background: `linear-gradient(145deg, ${gameInfo.accent}aa, #10131b)` }}>
          {bannerUrl ? <img src={bannerUrl} alt="" loading="lazy" /> : <span>{gameInfo.short}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <h2>{title}</h2>
          <p>{note}</p>
        </div>
        <ChevronRight className="size-4 shrink-0 text-zinc-500 transition group-hover:translate-x-0.5 group-hover:text-red-300" aria-hidden />
      </div>
      <div className="admin-tournament-card-meta">
        <div><Gamepad2 aria-hidden /><span><small>Game</small><strong>{game}</strong></span></div>
        <div><span className="admin-tournament-status-dot" /><span><small>Status</small><strong>{status}</strong></span></div>
        <div><CalendarDays aria-hidden /><span><small>Starts</small><strong>{starts}</strong></span></div>
        <div><Users aria-hidden /><span><small>{entryLabel}</small><strong>{teams}</strong></span></div>
      </div>
    </PendingLink>
  );
}
