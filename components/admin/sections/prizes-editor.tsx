"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";
import type { PrizeTier } from "@/lib/types";
import { EmptyRow, RemoveButton, SaveBar, SectionCard, labelClass, useSectionSave } from "./shared";

type Row = { key: string; place: string; reward: string; amount: string };

export function PrizesEditor({ slug, prizes }: { slug: string; prizes: PrizeTier[] }) {
  const [rows, setRows] = useState<Row[]>(() =>
    prizes.map((prize, index) => ({ key: `prize-${index}`, place: prize.place, reward: prize.reward, amount: String(prize.amount) })),
  );
  const form = useSectionSave(slug, "prizes");

  function update(key: string, patch: Partial<Row>) {
    form.touch();
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  return (
    <SectionCard title="Prize breakdown" description="Prizes appear on the public page.">
      <div className="grid gap-3">
        {rows.length ? (
          rows.map((row) => (
            <div key={row.key} className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_160px_auto]">
              <label className={labelClass}>
                Place
                <Input className={fieldClass} value={row.place} placeholder="Champion" onChange={(event) => update(row.key, { place: event.target.value })} />
              </label>
              <label className={labelClass}>
                Reward
                <Input className={fieldClass} value={row.reward} placeholder="Trophy and cash" onChange={(event) => update(row.key, { reward: event.target.value })} />
              </label>
              <label className={labelClass}>
                Amount (NPR)
                <Input className={fieldClass} type="number" min={0} value={row.amount} onChange={(event) => update(row.key, { amount: event.target.value })} />
              </label>
              <RemoveButton
                label={`Remove ${row.place || "prize"}`}
                onClick={() => {
                  form.touch();
                  setRows((current) => current.filter((item) => item.key !== row.key));
                }}
              />
            </div>
          ))
        ) : (
          <EmptyRow>No prizes yet. Add the first place to show a prize breakdown.</EmptyRow>
        )}
      </div>
      <SaveBar
        label="Save prizes"
        pending={form.pending}
        error={form.error}
        saved={form.saved}
        onSave={() => form.save(rows.map((row) => ({ place: row.place, reward: row.reward, amount: row.amount || "0" })))}
      >
        <button
          type="button"
          className="btn"
          onClick={() => {
            form.touch();
            setRows((current) => [...current, { key: crypto.randomUUID(), place: "", reward: "", amount: "0" }]);
          }}
        >
          Add prize
        </button>
      </SaveBar>
    </SectionCard>
  );
}
