import Link from "next/link";
import { AdminShell } from "@/components/admin-shell";
import { formatDate } from "@/lib/format";
import { statusLabel } from "@/lib/labels";
import { RegistrationGameCards } from "@/components/admin/registration-game-cards";
import { RegistrationTable } from "@/components/admin/registration-table";
import { listRegistrations, registrationGameCards } from "@/lib/admin/registrations";
import { requireAdmin } from "@/lib/admin-auth";
import { listManagedTournaments } from "@/lib/organizers";

const approvalErrors: Record<string, string> = {
  missing: "That registration could not be found. Reload the page.",
  duplicate: "A participant with that team name is already approved for that tournament.",
  full: "Every slot in that tournament is taken. Raise its team limit or remove a participant first.",
  save: "The approval could not be saved. Try again.",
};

export default async function Registrations({
  searchParams,
}: {
  searchParams: Promise<{ game?: string; error?: string }>;
}) {
  const { game, error } = await searchParams;
  const admin = await requireAdmin();
  const managed = await listManagedTournaments(admin);
  const rows = await listRegistrations({ slugs: managed.map((event) => event.slug) });
  const cards = registrationGameCards(rows);
  const selected = cards.find((card) => card.id === game);

  if (!selected) {
    return (
      <AdminShell active="Registrations">
        <div className="admin-heading">
          <div>
            <div className="eyebrow">Organizer tools</div>
            <h1>Registrations</h1>
            <p>A card appears for each game that has a team entry. Open a card to review only that game.</p>
          </div>
        </div>
        <RegistrationGameCards cards={cards} />
      </AdminShell>
    );
  }

  const filtered = rows.filter((row) => row.game === selected.id);

  return (
    <AdminShell active="Registrations">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">{selected.name}</div>
          <h1>{selected.name}</h1>
          <p>
            {filtered.length} {filtered.length === 1 ? "team" : "teams"} registered.{" "}
            {selected.tournaments
              .map((event) => `${event.title} closes ${event.deadline ? formatDate(event.deadline) : "without a date"} (${statusLabel[event.status]})`)
              .join(". ")}.
          </p>
        </div>
        <Link className="btn" href="/admin/registrations">
          All games
        </Link>
      </div>
      {error && approvalErrors[error] ? <p className="mb-4 text-sm text-red-300">{approvalErrors[error]}</p> : null}
      <RegistrationTable rows={filtered} returnTo={`/admin/registrations?game=${encodeURIComponent(selected.id)}`} />
    </AdminShell>
  );
}
