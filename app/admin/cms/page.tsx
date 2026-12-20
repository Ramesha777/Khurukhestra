import { SiteCmsForm } from "@/components/admin/site-cms-form";
import { AdminShell } from "@/components/admin-shell";
import { FlashNotice } from "@/components/notice-popup";
import { requireSuperAdmin } from "@/lib/admin-auth";
import { readSiteCms } from "@/lib/site-cms";

export default async function SiteCmsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireSuperAdmin();
  const [{ saved }, values] = await Promise.all([searchParams, readSiteCms()]);
  return (
    <AdminShell active="CMS">
      {saved === "1" ? <FlashNotice title="Contact details saved" message="The public contact details and social links are updated." clear={["saved"]} search="saved=1" /> : null}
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
