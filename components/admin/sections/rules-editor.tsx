"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { ruleSections } from "@/lib/tournaments/sections";
import type { RuleBook } from "@/lib/types";
import { SaveBar, SectionCard, labelClass, useSectionSave } from "./shared";

type Key = keyof RuleBook;

export function RulesEditor({ slug, rules }: { slug: string; rules: RuleBook }) {
  const [text, setText] = useState<Record<Key, string>>(() => ({
    general: rules.general.join("\n"),
    registration: rules.registration.join("\n"),
    gameplay: rules.gameplay.join("\n"),
    disqualification: rules.disqualification.join("\n"),
    conduct: rules.conduct.join("\n"),
    anticheat: rules.anticheat.join("\n"),
  }));
  const form = useSectionSave(slug, "rules");

  function payload() {
    return Object.fromEntries(
      ruleSections.map(([key]) => [
        key,
        text[key]
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
      ]),
    );
  }

  return (
    <SectionCard
      title="Rules"
      description="One rule per line."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        {ruleSections.map(([key, label]) => (
          <label key={key} className={labelClass}>
            {label}
            <Textarea
              className="min-h-40 bg-white/[0.03] py-3 text-sm text-white"
              value={text[key]}
              onChange={(event) => {
                form.touch();
                setText((current) => ({ ...current, [key]: event.target.value }));
              }}
            />
          </label>
        ))}
      </div>
      <SaveBar label="Save rules" pending={form.pending} error={form.error} saved={form.saved} onSave={() => form.save(payload())} />
    </SectionCard>
  );
}
