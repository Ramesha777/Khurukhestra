import { SiteCmsForm } from "@/components/admin/site-cms-form";
import { AdminShell } from "@/components/admin-shell";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { readSiteCms } from "@/lib/site-cms";

export default async function SiteCmsPage() {
  await requireSuperAdmin();
  const values = await readSiteCms();
  return (
    <AdminShell active="CMS">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Super Admin</div>
          <h1>CMS</h1>
          <p>Contact details and social links appear in the site footer and on the Contact page. Leave a social link blank to hide that icon.</p>
        </div>
      </div>
      <SiteCmsForm values={values} />
    </AdminShell>
  );
}
