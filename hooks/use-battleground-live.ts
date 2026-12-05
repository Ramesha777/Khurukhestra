"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export function useBattlegroundLive(tournamentId: string, enabled = true) {
  const router = useRouter();
  const [live, setLive] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const source = new EventSource(`/api/battleground/${tournamentId}/live`);
    source.onopen = () => setLive(true);
    source.onerror = () => setLive(false);
    source.onmessage = () => router.refresh();
    return () => source.close();
  }, [enabled, router, tournamentId]);

  return live;
}
