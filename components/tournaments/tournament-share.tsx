"use client";

import { useState } from "react";
import { Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatDateRange } from "@/lib/format";

export function TournamentShare({
  title,
  slug,
  game,
  startDate,
  endDate,
}: {
  title: string;
  slug: string;
  game: string;
  startDate: string;
  endDate: string;
}) {
  const [pending, setPending] = useState(false);
  const summary = `${title} · ${game} · ${formatDateRange(startDate, endDate)}`;

  async function share() {
    const url = `${window.location.origin}/tournaments/${slug}`;
    const payload = { title, text: summary, url };
    if (typeof navigator.share === "function") {
      setPending(true);
      try {
        await navigator.share(payload);
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        toast.error("Could not open the share sheet.");
      } finally {
        setPending(false);
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(`${summary}\n${url}`);
      toast.success("Link copied. Paste it into any app.");
    } catch {
      toast.error("Could not copy the link.");
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="h-12 border-white/20 bg-transparent px-6 text-white hover:border-red-400/70 hover:bg-white/5 hover:text-white"
      disabled={pending}
      onClick={share}
    >
      <Share2 aria-hidden />
      Share
    </Button>
  );
}
