import { unstable_cache } from "next/cache";
import { cache } from "react";
import { readPaymentSettingsUncached } from "@/lib/payment-settings";

export const readPaymentSettings = cache(() =>
  unstable_cache(readPaymentSettingsUncached, ["payment-settings"], {
    revalidate: 60,
    tags: ["payment-settings"],
  })(),
);
