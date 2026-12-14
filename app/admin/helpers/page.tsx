import { redirect } from "next/navigation";
import { OrganizerHelpers } from "@/components/admin/organizer-helpers";
import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/admin-auth";
import { listOrganizerHelpers } from "@/lib/organizers";

export default async function HelpersPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await requireAdmin();
  if (admin.role === "helper") redirect("/admin");
  const { error } = await searchParams;
  const helpers = await listOrganizerHelpers(admin.id);
  return (
    <AdminShell active="Helpers">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Organizer desk</div>
          <h1>Helpers</h1>
          <p>Invite someone to share this desk and help manage your tournaments.</p>
        </div>
      </div>
      {error === "helper" ? <p className="mb-4 text-sm text-red-300">The helper could not be removed.</p> : null}
      <OrganizerHelpers organizerId={admin.id} helpers={helpers} />
    </AdminShell>
  );
}
