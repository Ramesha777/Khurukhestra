import { z } from "zod";
import { createSupabase } from "@/lib/supabase/server";

export const paymentMethodIds = ["bank-transfer", "khalti", "esewa", "connect-ips"] as const;
export type PaymentMethodId = (typeof paymentMethodIds)[number];

export const paymentMethodLabels: Record<PaymentMethodId, string> = {
  "bank-transfer": "Bank transfer",
  khalti: "Khalti",
  esewa: "eSewa",
  "connect-ips": "Connect IPS",
};

export type PaymentMethod = {
  id: PaymentMethodId;
  enabled: boolean;
  accountNumber: string;
  accountName: string;
  bankName: string;
  qrCodeUrl: string;
};

const validOptionalUrl = (value: string) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
};

export const paymentMethodsSchema = z.array(z.object({
  id: z.enum(paymentMethodIds),
  enabled: z.boolean(),
  accountNumber: z.string().trim().max(100, "Account number is too long."),
  accountName: z.string().trim().max(120, "Account name is too long."),
  bankName: z.string().trim().max(120, "Bank name is too long."),
  qrCodeUrl: z.string().trim().max(600, "QR code URL is too long.").refine(validOptionalUrl, "Use a valid http or https URL."),
}).superRefine((method, context) => {
  if (!method.enabled) return;
  if (!method.accountName) context.addIssue({ code: "custom", path: ["accountName"], message: "Account name is required for enabled payment methods." });
  if (!method.accountNumber) context.addIssue({ code: "custom", path: ["accountNumber"], message: "Account number is required for enabled payment methods." });
  if (method.id === "bank-transfer" && !method.bankName) {
    context.addIssue({ code: "custom", path: ["bankName"], message: "Bank name is required for bank transfer." });
  }
})).length(4).superRefine((methods, context) => {
  if (new Set(methods.map((method) => method.id)).size !== paymentMethodIds.length) {
    context.addIssue({ code: "custom", message: "Each payment method must appear exactly once." });
  }
});

export function emptyPaymentMethods(): PaymentMethod[] {
  return paymentMethodIds.map((id) => ({
    id,
    enabled: false,
    accountNumber: "",
    accountName: "",
    bankName: "",
    qrCodeUrl: "",
  }));
}

export async function readPaymentSettingsUncached() {
  const { data, error } = await createSupabase()
    .from("payment_settings")
    .select("methods")
    .eq("id", true)
    .maybeSingle();

  if (error && (error.code === "PGRST205" || /could not find the table|schema cache/i.test(error.message ?? ""))) {
    return { ready: false, methods: emptyPaymentMethods() };
  }
  if (error) throw new Error(error.message);

  const parsed = paymentMethodsSchema.safeParse(data?.methods);
  if (!parsed.success) return { ready: true, methods: emptyPaymentMethods() };
  return {
    ready: true,
    methods: [...parsed.data].sort((a, b) => paymentMethodIds.indexOf(a.id) - paymentMethodIds.indexOf(b.id)),
  };
}

function sortMethods(methods: PaymentMethod[]) {
  return [...methods].sort((a, b) => paymentMethodIds.indexOf(a.id) - paymentMethodIds.indexOf(b.id));
}

export async function readPaymentSettingsForOwner(ownerId?: string) {
  if (!ownerId) return readPaymentSettingsUncached();
  const scoped = await createSupabase().from("organizer_payment_settings").select("methods").eq("organizer_id", ownerId).maybeSingle();
  if (scoped.error && (scoped.error.code === "PGRST205" || scoped.error.code === "42P01" || /could not find the table|schema cache/i.test(scoped.error.message ?? ""))) {
    return readPaymentSettingsUncached();
  }
  if (scoped.error) throw new Error(scoped.error.message);
  const parsed = paymentMethodsSchema.safeParse(scoped.data?.methods);
  if (!parsed.success) return { ready: true, methods: emptyPaymentMethods() };
  return { ready: true, methods: sortMethods(parsed.data) };
}
