import type { LiveStream } from "@/lib/live-streams";
import { streamPlatformLabel } from "@/lib/live-streams";

export function LiveStreamCard({ stream, tournamentName, matchName }: { stream: LiveStream; tournamentName: string; matchName?: string }) {
  let src = stream.embedUrl;
  if (stream.platform === "twitch" && typeof window !== "undefined") {
    const url = new URL(src);
    url.searchParams.set("parent", window.location.hostname);
    src = url.toString();
  }
  return (
    <section className="overflow-hidden rounded-2xl border border-red-500/30 bg-[#101014] shadow-[0_0_38px_-22px_rgba(239,68,68,0.7)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-red-300 uppercase"><span className="size-2 animate-pulse rounded-full bg-red-500" />Live Now</div>
          <h2 className="truncate font-heading text-lg font-semibold text-white">{tournamentName}</h2>
          {matchName ? <p className="text-sm text-zinc-400">{matchName}</p> : null}
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs text-zinc-200">{streamPlatformLabel(stream.platform)}</span>
      </header>
      <div className="aspect-video bg-black">
        <iframe className="size-full" src={src} title={`${tournamentName}${matchName ? ` · ${matchName}` : " live stream"}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    </section>
  );
}
