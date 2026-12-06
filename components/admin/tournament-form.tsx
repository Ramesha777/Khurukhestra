"use client";

import { useActionState, useState } from "react";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { games } from "@/lib/data/games";
import { formatFilterLabel, formatOptions, isBattlegroundFormat, statusLabel } from "@/lib/labels";
import { statusFromDates } from "@/lib/tournaments/status";
import { fieldClass } from "@/lib/styles";
import type { TournamentFields } from "@/lib/tournaments/form";
import type { ResultsFormat, TournamentFormat, TournamentTeamType } from "@/lib/types";
import { createTournamentAction, updateTournamentAction, type TournamentFormState } from "@/app/admin/tournaments/actions";

const resultsFormats: { value: ResultsFormat; label: string }[] = [
  { value: "table", label: "Table" },
  { value: "bracket", label: "Bracket" },
];
const formats = formatOptions;
const initial: TournamentFormState = { errors: {}, message: "" };

export function TournamentForm({
  values,
  mode,
}: {
  values: TournamentFields;
  mode: "create" | "edit";
}) {
  const action = mode === "create" ? createTournamentAction : updateTournamentAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const [bannerUrl, setBannerUrl] = useState(values.bannerUrl);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [format, setFormat] = useState<TournamentFormat>(isBattlegroundFormat(values.format) ? "battleground" : values.format);
  const [teamType, setTeamType] = useState<TournamentTeamType>(values.teamType);
  const [teamSize, setTeamSize] = useState(values.teamSize);
  const [sponsors, setSponsors] = useState(values.sponsors);
  const [sponsorUploading, setSponsorUploading] = useState<number | null>(null);
  const [sponsorUploadErrors, setSponsorUploadErrors] = useState<Record<number, string>>({});
  const errors = state.errors;
  const preview = /^https?:\/\//i.test(bannerUrl.trim());

  async function onBannerFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    const body = new FormData();
    const slug = event.target.form?.querySelector<HTMLInputElement>("#slug")?.value || values.slug;
    body.set("file", file);
    body.set("slug", slug);
    try {
      const response = await fetch("/api/admin/banner", { method: "POST", body });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        setUploadError(payload.error || "The banner could not be uploaded.");
        return;
      }
      setBannerUrl(payload.url);
    } catch {
      setUploadError("The banner could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  function updateSponsor(index: number, changes: Partial<(typeof sponsors)[number]>) {
    setSponsors((current) => current.map((sponsor, itemIndex) => itemIndex === index ? { ...sponsor, ...changes } : sponsor));
  }

  async function onSponsorFile(index: number, event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setSponsorUploading(index);
    setSponsorUploadErrors((current) => ({ ...current, [index]: "" }));
    const body = new FormData();
    const slug = event.target.form?.querySelector<HTMLInputElement>("#slug")?.value || values.slug || "tournament";
    body.set("file", file);
    body.set("slug", `${slug}-sponsor-${index + 1}`);
    try {
      const response = await fetch("/api/admin/banner", { method: "POST", body });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        setSponsorUploadErrors((current) => ({ ...current, [index]: payload.error || "The sponsor logo could not be uploaded." }));
        return;
      }
      updateSponsor(index, { logoUrl: payload.url });
    } catch {
      setSponsorUploadErrors((current) => ({ ...current, [index]: "The sponsor logo could not be uploaded." }));
    } finally {
      setSponsorUploading(null);
    }
  }

  return (
    <form action={formAction} className="admin-tournament-form grid gap-3">
      {mode === "edit" ? <input type="hidden" name="slug" value={values.slug} /> : null}
      {errors.form ? <p className="text-sm text-red-300">{errors.form}</p> : null}
      {state.message ? <p className="text-sm text-emerald-300">{state.message}</p> : null}
      <Field label="Banner image" htmlFor="bannerUrl" error={errors.bannerUrl || uploadError}>
        <input type="hidden" name="bannerUrl" value={bannerUrl} />
        <div className="admin-banner-layout">
          <div className="grid min-w-0 gap-2">
            <div className="admin-banner-row">
              <label className={`btn shrink-0 ${uploading || pending ? "pointer-events-none opacity-60" : ""}`}>
                {uploading ? "Uploading…" : "Upload image"}
                <input
                  id="banner-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="sr-only"
                  disabled={uploading || pending}
                  onChange={onBannerFile}
                />
              </label>
              <Input
                id="bannerUrl"
                value={bannerUrl}
                onChange={(event) => setBannerUrl(event.target.value)}
                placeholder="Paste image URL"
                inputMode="url"
                spellCheck={false}
                autoComplete="off"
                title={bannerUrl || undefined}
                aria-label="Banner image link"
              />
            </div>
            <p className="text-xs text-zinc-500">{uploading ? "Uploading…" : "JPG, PNG, WEBP, or GIF · 8 MB max"}</p>
          </div>
          <div className="admin-banner-preview">
            {preview ? <img src={bannerUrl.trim()} alt="" className="size-full object-cover" /> : <span>Preview</span>}
          </div>
        </div>
      </Field>
      <div className="admin-tournament-fields grid gap-3 sm:grid-cols-2">
        <Field label="Title" htmlFor="title" error={errors.title}>
          <Input id="title" name="title" className={fieldClass} defaultValue={values.title} required />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug}>
          <Input id="slug" name="slug" className={fieldClass} defaultValue={values.slug} required={mode === "create"} readOnly={mode === "edit"} />
        </Field>
        <Field label="Game" htmlFor="game" error={errors.game}>
          <select id="game" name="game" className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`} defaultValue={values.game}>
            {games.map((game) => (
              <option key={game.id} value={game.id}>
                {game.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Format" htmlFor="format" error={errors.format}>
          <select id="format" name="format" value={format} onChange={(event) => setFormat(event.target.value as TournamentFormat)} className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`}>
            {formats.map((item) => (
              <option key={item} value={item}>
                {formatFilterLabel[item]}
              </option>
            ))}
          </select>
          {isBattlegroundFormat(format) ? (
            <p className="text-xs text-zinc-500">
              Uses shared lobby scoring. Configure it in Scoring after saving.
            </p>
          ) : null}
        </Field>
        <Field label="Tournament type" htmlFor="teamType" error={errors.teamType}>
          <select
            id="teamType"
            name="teamType"
            className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`}
            value={teamType}
            onChange={(event) => {
              const next = event.target.value as TournamentTeamType;
              setTeamType(next);
              setTeamSize(next === "solo" ? 1 : next === "duo" ? 2 : 4);
            }}
          >
            <option value="solo">Solo · 1 player</option>
            <option value="duo">Duo · 2 players</option>
            <option value="squad">Squad · team</option>
          </select>
        </Field>
        {teamType === "squad" ? (
          <Field label="Players per squad" htmlFor="teamSize" error={errors.teamSize}>
            <Input
              id="teamSize"
              name="teamSize"
              type="number"
              min={3}
              max={8}
              className={fieldClass}
              value={teamSize}
              onChange={(event) => setTeamSize(Number(event.target.value))}
            />
          </Field>
        ) : <input type="hidden" name="teamSize" value={teamSize} />}
        <Field label="Status" htmlFor="status">
          <div id="status" className="admin-status-note">
            <span className="admin-status-pill">{statusLabel[statusFromDates(values)]}</span>
            <span>Calculated from tournament dates</span>
          </div>
        </Field>
        <Field label="Organizer" htmlFor="organizer" error={errors.organizer}>
          <Input id="organizer" name="organizer" className={fieldClass} defaultValue={values.organizer} />
        </Field>
        <Field label="Prize pool (NPR)" htmlFor="prizePool" error={errors.prizePool}>
          <Input id="prizePool" name="prizePool" type="number" min={0} className={fieldClass} defaultValue={values.prizePool} />
        </Field>
        <Field label="Registration fee (NPR)" htmlFor="registrationFee" error={errors.registrationFee}>
          <Input id="registrationFee" name="registrationFee" type="number" min={0} className={fieldClass} defaultValue={values.registrationFee} />
        </Field>
        <Field label="Registration opens" htmlFor="registrationOpens" error={errors.registrationOpens}>
          <Input id="registrationOpens" name="registrationOpens" type="date" className={fieldClass} defaultValue={values.registrationOpens} />
        </Field>
        <Field label="Registration deadline" htmlFor="registrationDeadline" error={errors.registrationDeadline}>
          <Input id="registrationDeadline" name="registrationDeadline" type="date" className={fieldClass} defaultValue={values.registrationDeadline} />
        </Field>
        <Field label="Start date" htmlFor="startDate" error={errors.startDate}>
          <Input id="startDate" name="startDate" type="date" className={fieldClass} defaultValue={values.startDate} />
        </Field>
        <Field label="End date" htmlFor="endDate" error={errors.endDate}>
          <Input id="endDate" name="endDate" type="date" className={fieldClass} defaultValue={values.endDate} />
        </Field>
        <Field label="Team limit" htmlFor="teamLimit" error={errors.teamLimit}>
          <Input id="teamLimit" name="teamLimit" type="number" min={2} className={fieldClass} defaultValue={values.teamLimit} />
        </Field>
        <Field label="Results dashboard" htmlFor="resultsFormat" error={errors.resultsFormat}>
          <select id="resultsFormat" name="resultsFormat" className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`} defaultValue={values.resultsFormat}>
            {resultsFormats.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-zinc-500">Choose a table or bracket for public results.</p>
        </Field>
        <Field label="Region" htmlFor="region" error={errors.region}>
          <Input id="region" name="region" className={fieldClass} defaultValue={values.region} />
        </Field>
        <Field label="Contact email" htmlFor="contactEmail" error={errors.contactEmail}>
          <Input id="contactEmail" name="contactEmail" type="email" className={fieldClass} defaultValue={values.contactEmail} />
        </Field>
        <Field label="Contact phone" htmlFor="contactPhone" error={errors.contactPhone}>
          <Input id="contactPhone" name="contactPhone" type="tel" className={fieldClass} defaultValue={values.contactPhone} placeholder="98XXXXXXXX" />
        </Field>
        <Field label="WhatsApp" htmlFor="contactWhatsapp" error={errors.contactWhatsapp}>
          <Input id="contactWhatsapp" name="contactWhatsapp" type="tel" className={fieldClass} defaultValue={values.contactWhatsapp} placeholder="98XXXXXXXX" />
        </Field>
      </div>
      <section className="rounded-xl border border-white/10 bg-black/15 p-4 sm:p-5" aria-labelledby="tournament-sponsors-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id="tournament-sponsors-heading" className="text-sm font-semibold text-white">Sponsors</h3>
            <p className="mt-1 text-xs text-zinc-500">Add a sponsor name and upload a logo or paste an image URL.</p>
          </div>
          <button
            type="button"
            className="btn"
            disabled={sponsors.length >= 20 || pending || sponsorUploading !== null}
            onClick={() => setSponsors((current) => [...current, { name: "", logoUrl: "" }])}
          >
            Add sponsor
          </button>
        </div>
        {errors.sponsors ? <p className="mt-3 text-xs text-red-300" role="alert">{errors.sponsors}</p> : null}
        <div className="mt-3 space-y-3">
          {sponsors.map((sponsor, index) => (
            <div key={index} className="grid min-w-0 gap-3 rounded-lg border border-white/[0.08] bg-white/[0.02] p-3 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_auto] sm:items-start">
              <Field label="Sponsor name" htmlFor={`sponsor-name-${index}`}>
                <Input
                  id={`sponsor-name-${index}`}
                  name="sponsorName"
                  className={fieldClass}
                  value={sponsor.name}
                  maxLength={80}
                  onChange={(event) => updateSponsor(index, { name: event.target.value })}
                  placeholder="Sponsor name"
                />
              </Field>
              <Field label="Logo image URL" htmlFor={`sponsor-logo-${index}`}>
                <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                  <label className={`btn shrink-0 ${sponsorUploading === index || pending ? "pointer-events-none opacity-60" : ""}`}>
                    {sponsorUploading === index ? "Uploading…" : "Upload logo"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      disabled={sponsorUploading !== null || pending}
                      onChange={(event) => void onSponsorFile(index, event)}
                    />
                  </label>
                  <Input
                    id={`sponsor-logo-${index}`}
                    name="sponsorLogoUrl"
                    type="url"
                    className={fieldClass}
                    value={sponsor.logoUrl}
                    onChange={(event) => updateSponsor(index, { logoUrl: event.target.value })}
                    placeholder="Paste image URL"
                    inputMode="url"
                    spellCheck={false}
                    autoComplete="off"
                  />
                </div>
                {sponsorUploadErrors[index] ? <p className="mt-2 text-xs text-red-300" role="alert">{sponsorUploadErrors[index]}</p> : null}
                {sponsor.logoUrl ? (
                  <img src={sponsor.logoUrl} alt={`${sponsor.name || "Sponsor"} logo preview`} className="mt-2 size-12 rounded-md border border-white/10 bg-white p-1 object-contain" />
                ) : null}
              </Field>
              <button
                type="button"
                className="btn text-red-300 hover:text-red-200"
                disabled={pending || sponsorUploading !== null}
                onClick={() => {
                  setSponsors((current) => current.filter((_, itemIndex) => itemIndex !== index));
                  setSponsorUploadErrors({});
                }}
              >
                Remove
              </button>
            </div>
          ))}
          {!sponsors.length ? <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-xs text-zinc-500">No sponsors added.</p> : null}
        </div>
      </section>
      <Field label="Description" htmlFor="description" error={errors.description}>
        <Textarea id="description" name="description" className={`${fieldClass} min-h-24 py-3`} defaultValue={values.description} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-zinc-200">
        <input type="checkbox" name="featured" defaultChecked={values.featured} />
        Show on the home page
      </label>
      <div>
        <Button type="submit" disabled={pending || uploading || sponsorUploading !== null}>
          {pending ? "Saving…" : uploading || sponsorUploading !== null ? "Uploading…" : mode === "create" ? "Create tournament" : "Update tournament"}
        </Button>
      </div>
    </form>
  );
}
