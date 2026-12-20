import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { GoogleSignInButton } from "@/components/login/google-sign-in-button";
import { Brand } from "@/components/shared/brand";
import { getCurrentAdmin, hasBootstrapAdmin, isGoogleLoginConfigured } from "@/lib/admin-auth";

const errors: Record<string, string> = {
  setup: "Google sign-in is not configured yet. Contact the platform owner.",
  oauth: "Google sign-in could not be completed. Try again.",
  "not-authorized": "This Google account is not on the administrator access list.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const admin = await getCurrentAdmin();
  if (admin) redirect("/admin");
  const { error } = await searchParams;
  const message = error ? errors[error] : "";
  const configured = isGoogleLoginConfigured();
  const bootstrapReady = hasBootstrapAdmin();

  return (
    <main className="grid min-h-screen place-items-center bg-[#090b10] px-4 py-10 text-white">
      <section className="w-full max-w-md rounded-2xl border border-white/10 bg-[#11141c] p-7 shadow-2xl sm:p-9">
        <Brand compact />
        <p className="mt-8 text-xs font-semibold tracking-[0.2em] text-red-400 uppercase">Organizer desk</p>
        <h1 className="mt-2 font-heading text-3xl font-bold">Sign in</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">Administrator access is limited to approved Admin and Super Admin Google accounts.</p>
        {message ? <p className="mt-5 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-200" role="alert">{message}</p> : null}
        {!configured ? (
          <p className="mt-5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-amber-100">Google OAuth is not configured for this deployment.</p>
        ) : !bootstrapReady ? (
          <p className="mt-5 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-amber-100">For a new setup, configure the initial Super Admin email in the application environment.</p>
        ) : null}
        <GoogleSignInButton disabled={!configured} />
        <Link
          href="/"
          className="mt-3 flex h-12 items-center justify-center gap-2 rounded-lg border border-white/15 text-sm font-semibold text-zinc-200 transition hover:border-white/30 hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to home
        </Link>
        <p className="mt-5 text-center text-xs text-zinc-500">Only accounts approved by a Super Admin can enter the organizer desk.</p>
      </section>
    </main>
  );
}

