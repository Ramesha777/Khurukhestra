import { unstable_cache } from "next/cache";
import { cache } from "react";
import { readPaymentSettingsForOwner, readPaymentSettingsUncached } from "@/lib/payment-settings";

export const readPaymentSettings = cache(() =>
  unstable_cache(readPaymentSettingsUncached, ["payment-settings"], {
    revalidate: 60,
    tags: ["payment-settings"],
  })(),
);

export const readTournamentPaymentSettings = cache((ownerId?: string) => {
  if (!ownerId) return readPaymentSettings();
  return unstable_cache(() => readPaymentSettingsForOwner(ownerId), ["payment-settings", ownerId], {
    revalidate: 60,
    tags: ["payment-settings"],
  })();
});
