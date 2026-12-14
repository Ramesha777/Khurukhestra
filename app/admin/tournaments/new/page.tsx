import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin-shell";
import { TournamentForm } from "@/components/admin/tournament-form";
import { requireAdmin } from "@/lib/admin-auth";
import { blankTournamentFields } from "@/lib/tournaments/form";
import { tournamentsReady } from "@/lib/tournaments/store";

export default async function NewTournamentPage() {
  if (!(await tournamentsReady())) redirect("/admin/tournaments");
  const admin = await requireAdmin();
  if (admin.role === "helper") redirect("/admin/tournaments");
  return (
    <AdminShell active="Tournaments">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Organizer tools</div>
          <h1>New tournament</h1>
          <p>Saves publish the tournament immediately.</p>
        </div>
      </div>
      <section className="card">
        <TournamentForm mode="create" values={blankTournamentFields()} />
      </section>
    </AdminShell>
  );
}
