export const tournamentTabs = [
  { value: "overview", label: "Overview" },
  { value: "rules", label: "Rules" },
  { value: "participants", label: "Participants" },
  { value: "schedule", label: "Schedule" },
  { value: "results", label: "Results" },
  { value: "media", label: "Media" },
  { value: "updates", label: "Updates" },
] as const;

export type TournamentTab = (typeof tournamentTabs)[number]["value"];

export function isTournamentTab(value: string | undefined): value is TournamentTab {
  return tournamentTabs.some((tab) => tab.value === value);
}
