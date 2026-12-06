"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { setRegistrationStatusAction } from "@/app/admin/tournaments/section-actions";
import { createSupabase } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";
import { paymentMethodsSchema } from "@/lib/payment-settings";

export type PaymentSettingsActionState = { error: string; message: string };

export async function savePaymentSettingsAction(
  _state: PaymentSettingsActionState,
  formData: FormData,
): Promise<PaymentSettingsActionState> {
  await requireAdmin();
  let input: unknown;
  try {
    input = JSON.parse(String(formData.get("methods") ?? ""));
  } catch {
    return { error: "Payment details could not be read. Check the form and try again.", message: "" };
  }

  const parsed = paymentMethodsSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check the payment details.", message: "" };

  const { error } = await createSupabase().from("payment_settings").upsert({
    id: true,
    methods: parsed.data,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error(error);
    if (error.code === "PGRST205" || /could not find the table|schema cache/i.test(error.message ?? "")) {
      return { error: "Apply the payment checkout migration in Supabase before saving payment details.", message: "" };
    }
    return { error: "Payment details could not be saved.", message: "" };
  }

  revalidateTag("payment-settings");
  revalidatePath("/admin/payments");
  revalidatePath("/tournaments", "page");
  revalidatePath("/tournaments/[slug]", "page");
  return { error: "", message: "Payment details saved." };
}

export async function reviewRegistrationFeeAction(registrationId: string, decision: "accepted" | "rejected") {
  await requireAdmin();
  const supabase = createSupabase();
  const { data, error } = await supabase.from("registrations").select("id, tournament_slug").eq("id", registrationId).maybeSingle();
  if (error || !data) return { error: "That registration could not be found." };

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
