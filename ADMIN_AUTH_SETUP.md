# Administrator Google sign-in setup

The organizer desk uses Google OAuth plus an administrator allow-list in Supabase. Only active `admin` and `super_admin` records can enter `/admin`.

## 1. Apply the Supabase migration

Run [`supabase/migrations/20261205230000_admin_auth.sql`](supabase/migrations/20261205230000_admin_auth.sql) in the Supabase SQL Editor. This creates `public.admin_users`. The app accesses it through the existing server-only service role; no browser-side Supabase access is added.

## 2. Configure Google OAuth

Create a Google OAuth **Web application** client and add these authorized redirect URIs:

- Local: `http://localhost:3000/api/auth/google/callback`
- Production: `https://<your-domain>/api/auth/google/callback`

Set the following server environment variables and restart/redeploy the app:

```text
APP_BASE_URL=https://<your-domain>
GOOGLE_CLIENT_ID=<Google OAuth client ID>
GOOGLE_CLIENT_SECRET=<Google OAuth client secret>
ADMIN_AUTH_SECRET=<random secret with at least 32 characters>

SUPABASE_URL=<existing Supabase URL>
SUPABASE_SERVICE_ROLE_KEY=<existing Supabase service role key>
```

For local development, set `APP_BASE_URL=http://localhost:3000`. `SUPER_ADMIN_EMAILS` accepts comma-separated verified Google account emails. These bootstrap accounts are always Super Admins and cannot be demoted or disabled from the admin page.

## 3. Grant administrator access

Open `/login` and sign in with a bootstrap Super Admin Google account. From **Admin access** in the sidebar, add an email as Admin or Super Admin. The user can then sign in with that same verified Google account; the app links it on first login. Roles and active status are checked against Supabase on every admin request, so access changes take effect immediately.

The Super Admin dashboard summarizes registrations, tournament activity, administrator accounts, and submitted entry fees grouped by payment method. It treats confirmed and checked-in registrations as verified; pending entries are estimates until reviewed. It is not a bank balance or payout ledger.
