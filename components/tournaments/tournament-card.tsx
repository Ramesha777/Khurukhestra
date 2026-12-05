import Link from "next/link";
import { Calendar, Trophy, Users } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { getGame } from "@/lib/data/games";
import { formatNpr } from "@/lib/format";
import { registrationClosesLabel } from "@/lib/tournaments/status";
import type { Tournament } from "@/lib/types";

export function TournamentCard({ tournament }: { tournament: Tournament }) {
  const game = getGame(tournament.game);
  const registered = tournament.teams.length;

  return (
    <Link
      href={`/tournaments/${tournament.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl bg-[#12141c] ring-1 ring-white/10 transition duration-300 hover:-translate-y-1 hover:ring-red-500/70 hover:shadow-[0_24px_50px_-28px_rgba(220,38,38,0.7)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div
        className="relative h-44"
        style={{ background: `linear-gradient(145deg, #090b10 0%, ${game.accent}99 55%, #2a0c10 100%)` }}
      >
        {tournament.bannerUrl ? (
          <img src={tournament.bannerUrl} alt="" className="absolute inset-0 size-full object-cover" />
        ) : (
          <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:18px_18px]" />
        )}
        {tournament.bannerUrl ? <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" /> : null}
        <p className="absolute bottom-3 left-4 font-heading text-2xl font-extrabold tracking-wide text-white uppercase italic">
          {game.short}
        </p>
        <StatusBadge status={tournament.status} solid className="absolute top-3 right-3 shadow-md" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] tracking-wide text-zinc-500 uppercase">{game.name}</p>
        <h3 className="mt-1 font-heading text-xl leading-tight font-bold text-white group-hover:text-red-100">{tournament.title}</h3>
        <ul className="mt-4 space-y-2 text-sm text-zinc-300">
          <li className="flex items-center gap-2">
            <Trophy className="size-4 text-red-500" />
            <span>Prize {formatNpr(tournament.prizePool)}</span>
          </li>
          <li className="flex items-center gap-2">
            <Users className="size-4 text-red-500" />
            <span>
              {registered} / {tournament.teamLimit} teams
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Calendar className="size-4 text-red-500" />
            <span>{registrationClosesLabel(tournament)}</span>
          </li>
        </ul>
      </div>
    </Link>
  );
}
