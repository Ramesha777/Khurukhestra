import type { ScoringRule } from "@/lib/battleground/types";

/** A starting placement table an organizer can load into the form and edit before saving. */
export const standardPlacementTable: ScoringRule[] = [
  { position: 1, points: 12 },
  { position: 2, points: 9 },
  { position: 3, points: 8 },
  { position: 4, points: 7 },
  { position: 5, points: 6 },
  { position: 6, points: 5 },
  { position: 7, points: 4 },
  { position: 8, points: 3 },
  { position: 9, points: 2 },
  { position: 10, points: 1 },
  { position: 11, points: 0 },
  { position: 12, points: 0 },
];
