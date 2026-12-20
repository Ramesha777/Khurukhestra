import { redirect } from "next/navigation";
import { OrganizerHelpers } from "@/components/admin/organizer-helpers";
import { AdminShell } from "@/components/admin-shell";
import { FlashNotice } from "@/components/notice-popup";
import { requireAdmin } from "@/lib/admin-auth";
import { listOrganizerHelpers } from "@/lib/organizers";

export default async function HelpersPage({ searchParams }: { searchParams: Promise<{ error?: string; removed?: string; invited?: string }> }) {
  const admin = await requireAdmin();
  if (admin.role !== "admin") redirect("/admin");
  const { error, removed, invited } = await searchParams;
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
      {invited === "1" ? <FlashNotice title="Helper invited" message="They can sign in with that verified Google account and open this desk." clear={["invited"]} search="invited=1" /> : null}
      {removed === "1" ? <FlashNotice title="Helper removed" message="That helper can no longer open this desk." clear={["removed"]} search="removed=1" /> : null}
      <OrganizerHelpers organizerId={admin.id} helpers={helpers} />
    </AdminShell>
  );
}
