"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { MediaItem, Tournament } from "@/lib/types";
import { getVideoEmbed } from "@/lib/media-embed";
import { cn } from "@/lib/utils";

const filters = ["All", "Gallery", "Highlights", "Posters", "Moments"] as const;

const tones = ["#67e8f9", "#8b7cff", "#60a5fa", "#f5b942", "#ff6a8a", "#3ddc97"];

export function MediaPanel({ tournament }: { tournament: Tournament }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [active, setActive] = useState<MediaItem | null>(null);
  const items = tournament.media.filter((item) => filter === "All" || item.category === filter);
  const activeVideo = active?.type === "video" && active.url
    ? getVideoEmbed(active.url, typeof window === "undefined" ? undefined : window.location.hostname)
    : null;

  return (
    <div className="space-y-5">
      <div className="flex gap-2 overflow-x-auto">
        {filters.map((item) => (
          <Button
            key={item}
            type="button"
            variant={filter === item ? "default" : "outline"}
            className="h-9"
            onClick={() => setFilter(item)}
          >
            {item}
          </Button>
        ))}
      </div>
      {items.length ? null : (
        <p className="text-sm text-zinc-400">{tournament.media.length ? "Nothing in this category yet." : "Photos, posters, and highlights appear here once the organizer posts them."}</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActive(item)}
            className="overflow-hidden rounded-2xl text-left ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:ring-red-500/40"
          >
            <div
              className="relative flex h-40 items-end p-4"
              style={{ background: `linear-gradient(145deg, #0c1018, ${tones[index % tones.length]}88)` }}
            >
              {item.url && item.type !== "video" ? <img src={item.url} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" /> : null}
              <span className="relative rounded-full bg-black/60 px-2 py-1 text-[11px] tracking-wide text-white uppercase">{item.type}</span>
              {item.type === "video" ? (
                <span className="absolute top-1/2 left-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-slate-950">
                  <Play className="size-5 fill-current" />
                </span>
              ) : null}
            </div>
            <div className="bg-white/[0.03] p-4">
              <p className="text-xs text-red-400">{item.category}</p>
              <p className="mt-1 font-medium text-white">{item.title}</p>
              <p className={cn("mt-1 text-sm text-zinc-400")}>{item.caption}</p>
            </div>
          </button>
        ))}
      </div>
      <Dialog open={Boolean(active)} onOpenChange={(open) => !open && setActive(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl text-white">{active?.title}</DialogTitle>
            <DialogDescription>{active?.caption}</DialogDescription>
          </DialogHeader>
          <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-black ring-1 ring-white/10">
            {active?.type === "video" ? (
              activeVideo?.kind === "video" ? (
                <video className="size-full" src={activeVideo.src} controls autoPlay playsInline />
              ) : activeVideo?.kind === "iframe" ? (
                <iframe
                  className="size-full"
                  src={activeVideo.src}
                  title={active.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <p className="max-w-xs px-6 text-center text-sm text-zinc-300">
                  Add a valid video URL in the tournament Media section to play it here.
                </p>
              )
            ) : active?.url ? (
              <img src={active.url} alt={active.title} className="size-full object-contain" />
            ) : (
              <p className="text-sm text-zinc-400">{active?.category}</p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
