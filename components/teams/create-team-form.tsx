"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useNotice } from "@/components/notice-popup";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { games } from "@/lib/data/games";
import { validateTeam, type FieldErrors } from "@/lib/forms";
import { ctaClass, fieldClass } from "@/lib/styles";
import type { GameId } from "@/lib/types";

const initial = { teamName: "", tag: "", game: "" as GameId | "", region: "", captain: "", email: "", phone: "", notes: "" };

export function CreateTeamForm() {
  const { showSuccess } = useNotice();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  function set<K extends keyof typeof values>(key: K, value: (typeof values)[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateTeam(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setPending(true);
    try {
      const response = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json()) as { ok?: boolean; errors?: FieldErrors };
      if (!response.ok || !body.ok) {
        setErrors(body.errors ?? { form: "The team could not be created." });
        toast.error("Check the form and try again.");
        return;
      }
      setDone(true);
      showSuccess("Team created. You can register it for an open tournament.", "Team created");
    } catch {
      toast.error("The desk could not be reached.");
    } finally {
      setPending(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-2xl bg-white/[0.03] p-6 ring-1 ring-red-500/30">
        <h2 className="font-heading text-2xl text-white">{values.teamName} is on the desk</h2>
        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          Tag {values.tag.toUpperCase()} is ready. Open a tournament and register this roster before the deadline.
        </p>
      </div>
    );
  }

  return (
    <form className="grid gap-4" onSubmit={onSubmit} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Team name" htmlFor="team-name" error={errors.teamName}>
          <Input id="team-name" className={fieldClass} value={values.teamName} onChange={(event) => set("teamName", event.target.value)} aria-invalid={Boolean(errors.teamName)} />
        </Field>
        <Field label="Tag" htmlFor="team-tag" error={errors.tag}>
          <Input id="team-tag" className={fieldClass} value={values.tag} onChange={(event) => set("tag", event.target.value.toUpperCase())} aria-invalid={Boolean(errors.tag)} maxLength={5} />
        </Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Game" htmlFor="team-game" error={errors.game}>
          <Select value={values.game || undefined} onValueChange={(value) => set("game", value as GameId)}>
            <SelectTrigger id="team-game" className={`${fieldClass} w-full`} aria-invalid={Boolean(errors.game)}>
              <SelectValue placeholder="Choose a game" />
            </SelectTrigger>
            <SelectContent position="popper">
              {games.map((game) => (
                <SelectItem key={game.id} value={game.id}>
                  {game.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Region" htmlFor="team-region" error={errors.region}>
          <Input id="team-region" className={fieldClass} value={values.region} onChange={(event) => set("region", event.target.value)} placeholder="Bagmati, Gandaki, Koshi…" aria-invalid={Boolean(errors.region)} />
        </Field>
      </div>
      <Field label="Captain name" htmlFor="team-captain" error={errors.captain}>
        <Input id="team-captain" className={fieldClass} value={values.captain} onChange={(event) => set("captain", event.target.value)} aria-invalid={Boolean(errors.captain)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="team-email" error={errors.email}>
          <Input id="team-email" type="email" className={fieldClass} value={values.email} onChange={(event) => set("email", event.target.value)} aria-invalid={Boolean(errors.email)} />
        </Field>
        <Field label="Phone number" htmlFor="team-phone" error={errors.phone}>
          <Input id="team-phone" type="tel" className={fieldClass} value={values.phone} onChange={(event) => set("phone", event.target.value)} aria-invalid={Boolean(errors.phone)} />
        </Field>
      </div>
      <Field label="Roster notes" htmlFor="team-notes">
        <Textarea id="team-notes" className="min-h-28 bg-white/[0.03]" value={values.notes} onChange={(event) => set("notes", event.target.value)} placeholder="Optional. Player names can be finished when you register." />
      </Field>
      {errors.form ? <p className="text-sm text-destructive">{errors.form}</p> : null}
      <Button type="submit" className={ctaClass} disabled={pending}>
        {pending ? "Creating…" : "Create Team"}
      </Button>
    </form>
  );
}
