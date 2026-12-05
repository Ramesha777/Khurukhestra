import Link from "next/link";
import { cn } from "@/lib/utils";

const items = [
  ["", "Lobbies"],
  ["/scoring", "Scoring"],
  ["/standings", "Standings"],
] as const;

export function BattlegroundNav({ slug, current }: { slug: string; current: "Lobbies" | "Scoring" | "Standings" }) {
  return (
    <nav className="mb-4 flex flex-wrap gap-2" aria-label="Battleground">
      {items.map(([path, label]) => (
        <Link
          key={label}
          href={`/admin/tournaments/${slug}/battleground${path}`}
          className={cn("btn", current === label && "btn-primary")}
          aria-current={current === label ? "page" : undefined}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
