"use client";

import { useTransition } from "react";
import { pickBracketWinner } from "@/app/admin/tournaments/actions";
import { WorldCupBracket } from "@/components/tournaments/world-cup-bracket";
import type { BracketRound, PrizeTier } from "@/lib/types";

export function BracketEditor({ slug, rounds, prizes, logos = {} }: { slug: string; rounds: BracketRound[]; prizes?: PrizeTier[]; logos?: Record<string, string> }) {
  const [pending, startTransition] = useTransition();

  return (
    <section className="card mt-4">
      <h2 className="text-lg font-semibold text-white">Bracket results</h2>
      <p className="mt-1 mb-3 text-xs text-zinc-500">Select a winner to advance them. The two semi-final losers meet under the final, and that winner is 3rd.</p>
      <WorldCupBracket
        rounds={rounds}
        prizes={prizes}
        logos={logos}
        pending={pending}
        onPick={(matchId, winner) => startTransition(() => pickBracketWinner(slug, matchId, winner))}
      />
    </section>
  );
}
