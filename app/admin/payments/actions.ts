"use server";

import { revalidatePath } from "next/cache";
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

  revalidatePath("/admin/payments");
  revalidatePath("/tournaments", "page");
  revalidatePath("/tournaments/[slug]", "page");
  return { error: "", message: "Payment details saved." };
}
