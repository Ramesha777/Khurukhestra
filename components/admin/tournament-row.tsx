"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";

export function TournamentRow({
  slug,
  title,
  note,
  game,
  status,
  starts,
  teams,
}: {
  slug: string;
  title: string;
  note: string;
  game: string;
  status: string;
  starts: string;
  teams: string;
}) {
  const router = useRouter();
  const href = `/admin/tournaments/${slug}`;

  return (
    <tr className="cursor-pointer transition-colors hover:bg-white/[0.04]" onClick={() => router.push(href)}>
      <td>
        <div className="team">
          <span>
            <Link href={href} className="text-white hover:text-red-300" onClick={(event) => event.stopPropagation()}>
              {title}
            </Link>
            <small style={{ display: "block", fontSize: 8, color: "#81899e", fontWeight: 400 }}>{note}</small>
          </span>
        </div>
      </td>
      <td>{game}</td>
      <td>{status}</td>
      <td>{starts}</td>
      <td>{teams}</td>
      <td style={{ width: 28, textAlign: "right" }}>
        <ChevronRight size={14} style={{ color: "#81899e" }} aria-hidden />
      </td>
    </tr>
  );
}
