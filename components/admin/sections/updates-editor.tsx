"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { fieldClass } from "@/lib/styles";
import type { UpdateItem } from "@/lib/types";
import { EmptyRow, RemoveButton, SaveBar, SectionCard, labelClass, useSectionSave } from "./shared";

export function UpdatesEditor({ slug, updates, today }: { slug: string; updates: UpdateItem[]; today: string }) {
  const [rows, setRows] = useState<UpdateItem[]>(updates);
  const form = useSectionSave(slug, "updates");

  function update(id: string, patch: Partial<UpdateItem>) {
    form.touch();
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  return (
    <SectionCard title="Updates" description="Newest updates appear first.">
      <div className="grid gap-4">
        {rows.length ? (
          rows.map((row) => (
            <div key={row.id} className="grid gap-3 rounded-xl border border-white/10 bg-black/20 p-4">
              <div className="grid items-end gap-3 sm:grid-cols-[1fr_170px_170px_auto]">
                <label className={labelClass}>
                  Title
                  <Input className={fieldClass} value={row.title} onChange={(event) => update(row.id, { title: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Date
                  <Input className={fieldClass} type="date" value={row.date} onChange={(event) => update(row.id, { date: event.target.value })} />
                </label>
                <label className={labelClass}>
                  Tag
                  <Input className={fieldClass} value={row.tag} placeholder="Schedule" onChange={(event) => update(row.id, { tag: event.target.value })} />
                </label>
                <RemoveButton
                  label={`Remove ${row.title || "update"}`}
                  onClick={() => {
                    form.touch();
                    setRows((current) => current.filter((item) => item.id !== row.id));
                  }}
                />
              </div>
              <label className={labelClass}>
                Message
                <Textarea className="min-h-24 bg-white/[0.03] py-3 text-sm text-white" value={row.body} onChange={(event) => update(row.id, { body: event.target.value })} />
              </label>
            </div>
          ))
        ) : (
          <EmptyRow>No updates yet. Add the first announcement.</EmptyRow>
        )}
      </div>
      <SaveBar
        label="Save updates"
        pending={form.pending}
        error={form.error}
        saved={form.saved}
        onSave={() => form.save([...rows].sort((a, b) => b.date.localeCompare(a.date)))}
      >
        <button
          type="button"
          className="btn"
          onClick={() => {
            form.touch();
            setRows((current) => [{ id: crypto.randomUUID(), title: "", date: today, tag: "Announcement", body: "" }, ...current]);
          }}
        >
          Add update
        </button>
      </SaveBar>
    </SectionCard>
  );
}
