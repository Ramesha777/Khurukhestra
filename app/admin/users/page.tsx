import { requireSuperAdmin } from "@/lib/admin-auth";
import { listAdminUsers } from "@/lib/admin-users";
import { AdminShell } from "@/components/admin-shell";
import { AdminAccessForm } from "@/components/admin/admin-access-form";
import { updateAdminUserAction } from "@/app/admin/users/actions";

const messages: Record<string, string> = {
  invalid: "Check the access level and try again.",
  missing: "That admin record could not be found. Refresh the page.",
  bootstrap: "The configured bootstrap Super Admin cannot be downgraded or disabled here.",
  "last-superadmin": "Keep at least one active Super Admin account.",
  save: "The access change could not be saved.",
};

export default async function AdminUsersPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  await requireSuperAdmin();
  const [users, params] = await Promise.all([listAdminUsers(), searchParams]);
  return (
    <AdminShell active="Admin access">
      <div className="admin-heading">
        <div>
          <div className="eyebrow">Super Admin</div>
          <h1>Admin access</h1>
          <p>Add approved Google accounts and manage administrator roles.</p>
        </div>
      </div>
      {params.error && messages[params.error] ? <p className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-200">{messages[params.error]}</p> : null}
      {params.saved ? <p className="mb-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3 text-sm text-emerald-200">Access updated.</p> : null}
      <AdminAccessForm />
      <section className="card table-card mt-5">
        <h2 className="text-lg font-semibold text-white">Approved accounts</h2>
        <p className="mt-1 mb-3 text-xs text-zinc-500">Access is matched to the verified Google account email on sign-in.</p>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Account</th><th colSpan={3}>Access</th></tr></thead>
            <tbody>
              {users.map((user) => {
                const bootstrap = process.env.SUPER_ADMIN_EMAILS?.split(",").some((email) => email.trim().toLowerCase() === user.email.toLowerCase()) ?? false;
                return (
                  <tr key={user.id}>
                    <td>
                      <span className="text-white">{user.displayName || user.email}</span>
                      <small className="block text-zinc-500">{user.email}{bootstrap ? " · Bootstrap account" : user.googleSub ? " · Google linked" : " · Awaiting first sign-in"}</small>
                    </td>
                    <td colSpan={3}>
                      <form action={updateAdminUserAction} className="flex flex-wrap items-center gap-3">
                        <input type="hidden" name="id" value={user.id} />
                        <select name="role" defaultValue={user.role} disabled={bootstrap} aria-label={`Role for ${user.email}`}>
                          <option value="admin">Admin</option>
                          <option value="helper">Helper</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                        <label className="flex items-center gap-2 text-xs text-zinc-400">
                          <input type="checkbox" name="active" defaultChecked={user.active} disabled={bootstrap} className="accent-red-500" />
                          Active
                        </label>
                        {bootstrap ? <span className="text-xs text-zinc-500">Protected by environment setting</span> : <button className="btn" type="submit">Save access</button>}
                      </form>
                    </td>
                  </tr>
                );
              })}
              {!users.length ? <tr><td colSpan={4}>No administrator accounts were found.</td></tr> : null}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  );
}
