"use client";

import { deleteTournamentAction } from "@/app/admin/tournaments/actions";

export function DeleteTournamentButton({ slug, title }: { slug: string; title: string }) {
  return (
    <form action={deleteTournamentAction}>
      <input type="hidden" name="slug" value={slug} />
      <button
        className="review"
        type="submit"
        onClick={(event) => {
          if (!window.confirm(`Delete ${title}? It will disappear from the public site.`)) event.preventDefault();
        }}
      >
        Delete
      </button>
    </form>
  );
}
