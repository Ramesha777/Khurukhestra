"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { setRegistrationStatusAction } from "@/app/admin/tournaments/section-actions";
import { createSupabase } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";
import { canManageOrganizer, requireTournamentManager } from "@/lib/organizers";
import { ownersColumnReady } from "@/lib/tournaments/store";
import { paymentMethodsSchema } from "@/lib/payment-settings";

export type PaymentSettingsActionState = { error: string; message: string };

export async function savePaymentSettingsAction(
  _state: PaymentSettingsActionState,
  formData: FormData,
): Promise<PaymentSettingsActionState> {
  const admin = await requireAdmin();
  const organizerId = String(formData.get("organizerId") ?? "");
  let input: unknown;
  try {
    input = JSON.parse(String(formData.get("methods") ?? ""));
  } catch {
    return { error: "Payment details could not be read. Check the form and try again.", message: "" };
  }

  const parsed = paymentMethodsSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the payment details.", message: "" };

  const supabase = createSupabase();
  const missing = (code?: string, message?: string) => code === "PGRST205" || code === "42P01" || /could not find the table|schema cache/i.test(message ?? "");
  if (!organizerId) {
    if (admin.role === "super_admin" || await ownersColumnReady()) return { error: "Choose the organiser whose payment details you are saving.", message: "" };
    const { error } = await supabase.from("payment_settings").upsert({
      id: true,
      methods: parsed.data,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.error(error);
      if (missing(error.code, error.message)) return { error: "Apply the payment checkout migration in Supabase before saving payment details.", message: "" };
      return { error: "Payment details could not be saved.", message: "" };
    }
  } else {
    if (!(await canManageOrganizer(admin, organizerId))) return { error: "Those payment details belong to another organiser.", message: "" };
    const { error } = await supabase.from("organizer_payment_settings").upsert({
      organizer_id: organizerId,
      methods: parsed.data,
      updated_at: new Date().toISOString(),
    });
    if (error) {
      console.error(error);
      if (missing(error.code, error.message)) return { error: "Apply the organizer migration in Supabase before saving this organiser’s payment details.", message: "" };
      return { error: "Payment details could not be saved.", message: "" };
    }
  }

  revalidateTag("payment-settings");
  revalidatePath("/admin/payments");
  revalidatePath("/tournaments", "page");
  revalidatePath("/tournaments/[slug]", "page");
  const next = new URLSearchParams();
  if (organizerId) next.set("organizer", organizerId);
  next.set("saved", "1");
  redirect(`/admin/payments?${next.toString()}`);
}

export async function reviewRegistrationFeeAction(registrationId: string, decision: "accepted" | "rejected") {
  const supabase = createSupabase();
  const { data, error } = await supabase.from("registrations").select("id, tournament_slug").eq("id", registrationId).maybeSingle();
  if (error || !data) return { error: "That registration could not be found." };
  await requireTournamentManager(String(data.tournament_slug));

  if (decision === "accepted") {
    const result = await setRegistrationStatusAction(String(data.tournament_slug), registrationId, "confirmed");
    if (result.error === "duplicate") return { error: "A team with that name is already on the roster." };
    if (result.error === "full") return { error: "This tournament is already full." };
    if (result.error) return { error: "The fee could not be confirmed." };
  }

  const reviewed = await supabase.from("registrations").update({ fee_status: decision }).eq("id", registrationId);
  if (reviewed.error && reviewed.error.code !== "42703" && !/column .* does not exist/i.test(reviewed.error.message ?? "")) {
    console.error(reviewed.error);
    return { error: "The fee decision could not be saved." };
  }
  if (reviewed.error && decision === "rejected") {
    return { error: "Apply the fee review migration in Supabase before rejecting a proof." };
  }

  revalidatePath("/admin/payments");
  revalidatePath("/admin/registrations");
  revalidatePath(`/tournaments/${data.tournament_slug}`);
  return { error: "" };
}
