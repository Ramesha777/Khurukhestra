"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "@/components/forms/field";
import { useAdminIdentity } from "@/components/admin/admin-role-provider";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SuccessNotice } from "@/components/notice-popup";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { findCatalogGame } from "@/lib/data/games";
import { formatFilterLabel, formatOptions, isBattlegroundFormat, statusLabel } from "@/lib/labels";
import { statusFromDates } from "@/lib/tournaments/status";
import { fieldClass } from "@/lib/styles";
import { readTournamentFields, type TournamentFields } from "@/lib/tournaments/form";
import {
  blankTournamentDraftFields,
  clearTournamentDraft,
  draftFieldsFromTournament,
  readTournamentDraft,
  tournamentDraftIsDirty,
  writeTournamentDraft,
  type TournamentDraftFields,
} from "@/lib/tournaments/draft";
import type { ResultsFormat, TournamentFormat, TournamentTeamType } from "@/lib/types";
import { createTournamentAction, updateTournamentAction, type TournamentFormState } from "@/app/admin/tournaments/actions";

const resultsFormats: { value: ResultsFormat; label: string }[] = [
  { value: "table", label: "Table" },
  { value: "bracket", label: "Bracket" },
];
const formats = formatOptions;
const initial: TournamentFormState = { errors: {}, message: "" };
const draftDelayMs = 400;

function gameFieldValue(game: string) {
  return findCatalogGame(game)?.name ?? game;
}

export function TournamentForm({
  values,
  mode,
}: {
  values: TournamentFields;
  mode: "create" | "edit";
}) {
  const router = useRouter();
  const admin = useAdminIdentity();
  const action = mode === "create" ? createTournamentAction : updateTournamentAction;
  const [state, formAction, pending] = useActionState(action, initial);
  const [fields, setFields] = useState<TournamentDraftFields>(() => draftFieldsFromTournament(values));
  const [clientErrors, setClientErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [sponsorUploading, setSponsorUploading] = useState<number | null>(null);
  const [sponsorUploadErrors, setSponsorUploadErrors] = useState<Record<number, string>>({});
  const [draftReady, setDraftReady] = useState(mode !== "create");
  const [draftStatus, setDraftStatus] = useState("");
  const [discardOpen, setDiscardOpen] = useState(false);
  const skipDraftSave = useRef(false);
  const errors = { ...state.errors, ...clientErrors };
  const preview = /^https?:\/\//i.test(fields.bannerUrl.trim());
  const dirty = useMemo(() => tournamentDraftIsDirty(fields), [fields]);

  function updateField<Key extends keyof TournamentDraftFields>(key: Key, value: TournamentDraftFields[Key]) {
    setFields((current) => ({ ...current, [key]: value }));
  }

  useEffect(() => {
    if (mode !== "create") return;
    const draft = readTournamentDraft(admin.id);
    if (draft) {
      skipDraftSave.current = true;
      setFields(draft);
      setDraftStatus("Draft restored");
    }
    setDraftReady(true);
  }, [admin.id, mode]);

  useEffect(() => {
    if (mode !== "create" || !draftReady) return;
    if (skipDraftSave.current) {
      skipDraftSave.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      if (!dirty) {
        clearTournamentDraft(admin.id);
        setDraftStatus("");
        return;
      }
      setDraftStatus(writeTournamentDraft(admin.id, fields) ? "Draft saved" : "");
    }, draftDelayMs);
    return () => window.clearTimeout(timer);
  }, [admin.id, dirty, draftReady, fields, mode]);

  useEffect(() => {
    if (mode !== "create" || !state.createdSlug) return;
    clearTournamentDraft(admin.id);
    router.push(`/admin/tournaments/${state.createdSlug}?created=1`);
  }, [admin.id, mode, router, state.createdSlug]);

  async function onBannerFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    const body = new FormData();
    body.set("file", file);
    body.set("slug", fields.slug || values.slug);
    try {
      const response = await fetch("/api/admin/banner", { method: "POST", body });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        setUploadError(payload.error || "The banner could not be uploaded.");
        return;
      }
      updateField("bannerUrl", payload.url);
    } catch {
      setUploadError("The banner could not be uploaded.");
    } finally {
      setUploading(false);
    }
  }

  function updateSponsor(index: number, changes: Partial<(typeof fields.sponsors)[number]>) {
    setFields((current) => ({
      ...current,
      sponsors: current.sponsors.map((sponsor, itemIndex) => itemIndex === index ? { ...sponsor, ...changes } : sponsor),
    }));
  }

  async function onSponsorFile(index: number, event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setSponsorUploading(index);
    setSponsorUploadErrors((current) => ({ ...current, [index]: "" }));
    const body = new FormData();
    body.set("file", file);
    body.set("slug", `${fields.slug || values.slug || "tournament"}-sponsor-${index + 1}`);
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

  function discardDraft() {
    skipDraftSave.current = true;
    clearTournamentDraft(admin.id);
    setFields(blankTournamentDraftFields());
    setClientErrors({});
    setUploadError("");
    setSponsorUploadErrors({});
    setDraftStatus("");
    setDiscardOpen(false);
  }

  return (
    <form
      action={formAction}
      className="admin-tournament-form grid gap-3"
      noValidate
      onSubmit={(event) => {
        const formData = new FormData(event.currentTarget);
        const checked = readTournamentFields(formData, mode === "edit" ? values.slug : undefined);
        if (Object.keys(checked.errors).length) {
          event.preventDefault();
          setClientErrors(checked.errors);
          return;
        }
        setClientErrors({});
      }}
    >
      {mode === "edit" ? <input type="hidden" name="slug" value={values.slug} /> : null}
      {mode === "create" ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-zinc-500" aria-live="polite">{draftStatus}</p>
          {dirty ? (
            <button type="button" className="btn" onClick={() => setDiscardOpen(true)} disabled={pending}>
              Discard draft
            </button>
          ) : null}
        </div>
      ) : null}
      {errors.form ? <p className="text-sm text-red-300">{errors.form}</p> : null}
      <SuccessNotice active={Boolean(state.message) && !pending} title="Tournament updated" message={state.message} />
      <Field label="Banner image" htmlFor="bannerUrl" error={errors.bannerUrl || uploadError}>
        <input type="hidden" name="bannerUrl" value={fields.bannerUrl} />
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
                value={fields.bannerUrl}
                onChange={(event) => updateField("bannerUrl", event.target.value)}
                placeholder="Paste image URL"
                inputMode="url"
                spellCheck={false}
                autoComplete="off"
                title={fields.bannerUrl || undefined}
                aria-label="Banner image link"
                aria-invalid={Boolean(errors.bannerUrl)}
              />
            </div>
            <p className="text-xs text-zinc-500">{uploading ? "Uploading…" : "JPG, PNG, WEBP, or GIF · 8 MB max"}</p>
          </div>
          <div className="admin-banner-preview">
            {preview ? <img src={fields.bannerUrl.trim()} alt="" className="size-full object-cover" /> : <span>Preview</span>}
          </div>
        </div>
      </Field>
      <div className="admin-tournament-fields grid gap-3 sm:grid-cols-2">
        <Field label="Title" htmlFor="title" error={errors.title}>
          <Input id="title" name="title" className={fieldClass} value={fields.title} onChange={(event) => updateField("title", event.target.value)} aria-invalid={Boolean(errors.title)} />
        </Field>
        <Field label="Slug" htmlFor="slug" error={errors.slug}>
          <Input id="slug" name="slug" className={fieldClass} value={fields.slug} onChange={(event) => updateField("slug", event.target.value)} readOnly={mode === "edit"} aria-invalid={Boolean(errors.slug)} />
        </Field>
        <Field label="Game" htmlFor="game" error={errors.game}>
          <Input
            id="game"
            name="game"
            className={fieldClass}
            value={gameFieldValue(fields.game)}
            maxLength={60}
            autoComplete="off"
            onChange={(event) => updateField("game", event.target.value)}
            placeholder="PUBG Mobile, Free Fire, or any other game"
            aria-invalid={Boolean(errors.game)}
          />
          <p className="text-xs text-zinc-500">Type any game name, including a game that is not listed on the site.</p>
        </Field>
        <Field label="Format" htmlFor="format" error={errors.format}>
          <select id="format" name="format" value={fields.format} onChange={(event) => updateField("format", event.target.value as TournamentFormat)} className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`} aria-invalid={Boolean(errors.format)}>
            {formats.map((item) => (
              <option key={item} value={item}>
                {formatFilterLabel[item]}
              </option>
            ))}
          </select>
          {isBattlegroundFormat(fields.format) ? (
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
            value={fields.teamType}
            onChange={(event) => {
              const next = event.target.value as TournamentTeamType;
              setFields((current) => ({
                ...current,
                teamType: next,
                teamSize: next === "solo" ? "1" : next === "duo" ? "2" : "4",
              }));
            }}
            aria-invalid={Boolean(errors.teamType)}
          >
            <option value="solo">Solo · 1 player</option>
            <option value="duo">Duo · 2 players</option>
            <option value="squad">Squad · team</option>
          </select>
        </Field>
        {fields.teamType === "squad" ? (
          <Field label="Players per squad" htmlFor="teamSize" error={errors.teamSize}>
            <Input
              id="teamSize"
              name="teamSize"
              type="number"
              min={3}
              max={8}
              className={fieldClass}
              value={fields.teamSize}
              onChange={(event) => updateField("teamSize", event.target.value)}
              aria-invalid={Boolean(errors.teamSize)}
            />
          </Field>
        ) : <input type="hidden" name="teamSize" value={fields.teamSize} />}
        <Field label="Status" htmlFor="status">
          <div id="status" className="admin-status-note">
            <span className="admin-status-pill">{statusLabel[statusFromDates({
              status: values.status,
              registrationOpens: fields.registrationOpens,
              registrationDeadline: fields.registrationDeadline,
              startDate: fields.startDate,
              endDate: fields.endDate,
            })]}</span>
            <span>Calculated from tournament dates</span>
          </div>
        </Field>
        <Field label="Organizer" htmlFor="organizer" error={errors.organizer}>
          <Input id="organizer" name="organizer" className={fieldClass} value={fields.organizer} onChange={(event) => updateField("organizer", event.target.value)} aria-invalid={Boolean(errors.organizer)} />
        </Field>
        <Field label="Prize pool (NPR)" htmlFor="prizePool" error={errors.prizePool}>
          <Input id="prizePool" name="prizePool" type="number" min={0} className={fieldClass} value={fields.prizePool} onChange={(event) => updateField("prizePool", event.target.value)} aria-invalid={Boolean(errors.prizePool)} />
        </Field>
        <Field label="Registration fee (NPR)" htmlFor="registrationFee" error={errors.registrationFee}>
          <Input id="registrationFee" name="registrationFee" type="number" min={0} className={fieldClass} value={fields.registrationFee} onChange={(event) => updateField("registrationFee", event.target.value)} aria-invalid={Boolean(errors.registrationFee)} />
        </Field>
        <Field label="Registration opens" htmlFor="registrationOpens" error={errors.registrationOpens}>
          <Input id="registrationOpens" name="registrationOpens" type="date" className={fieldClass} value={fields.registrationOpens} onChange={(event) => updateField("registrationOpens", event.target.value)} aria-invalid={Boolean(errors.registrationOpens)} />
        </Field>
        <Field label="Registration deadline" htmlFor="registrationDeadline" error={errors.registrationDeadline}>
          <Input id="registrationDeadline" name="registrationDeadline" type="date" className={fieldClass} value={fields.registrationDeadline} onChange={(event) => updateField("registrationDeadline", event.target.value)} aria-invalid={Boolean(errors.registrationDeadline)} />
        </Field>
        <Field label="Start date" htmlFor="startDate" error={errors.startDate}>
          <Input id="startDate" name="startDate" type="date" className={fieldClass} value={fields.startDate} onChange={(event) => updateField("startDate", event.target.value)} aria-invalid={Boolean(errors.startDate)} />
        </Field>
        <Field label="End date" htmlFor="endDate" error={errors.endDate}>
          <Input id="endDate" name="endDate" type="date" className={fieldClass} value={fields.endDate} onChange={(event) => updateField("endDate", event.target.value)} aria-invalid={Boolean(errors.endDate)} />
        </Field>
        <Field label="Team limit" htmlFor="teamLimit" error={errors.teamLimit}>
          <Input id="teamLimit" name="teamLimit" type="number" min={2} className={fieldClass} value={fields.teamLimit} onChange={(event) => updateField("teamLimit", event.target.value)} aria-invalid={Boolean(errors.teamLimit)} />
        </Field>
        <Field label="Results dashboard" htmlFor="resultsFormat" error={errors.resultsFormat}>
          <select id="resultsFormat" name="resultsFormat" className={`${fieldClass} rounded-md border border-white/15 px-3 text-sm`} value={fields.resultsFormat} onChange={(event) => updateField("resultsFormat", event.target.value === "bracket" ? "bracket" : "table")}>
            {resultsFormats.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-zinc-500">Choose a table or bracket for public results.</p>
        </Field>
        <Field label="Region" htmlFor="region" error={errors.region}>
          <Input id="region" name="region" className={fieldClass} value={fields.region} onChange={(event) => updateField("region", event.target.value)} aria-invalid={Boolean(errors.region)} />
        </Field>
        <Field label="Contact email" htmlFor="contactEmail" error={errors.contactEmail}>
          <Input id="contactEmail" name="contactEmail" type="email" className={fieldClass} value={fields.contactEmail} onChange={(event) => updateField("contactEmail", event.target.value)} aria-invalid={Boolean(errors.contactEmail)} />
        </Field>
        <Field label="Contact phone" htmlFor="contactPhone" error={errors.contactPhone}>
          <Input id="contactPhone" name="contactPhone" type="tel" className={fieldClass} value={fields.contactPhone} onChange={(event) => updateField("contactPhone", event.target.value)} placeholder="98XXXXXXXX" aria-invalid={Boolean(errors.contactPhone)} />
        </Field>
        <Field label="WhatsApp" htmlFor="contactWhatsapp" error={errors.contactWhatsapp}>
          <Input id="contactWhatsapp" name="contactWhatsapp" type="tel" className={fieldClass} value={fields.contactWhatsapp} onChange={(event) => updateField("contactWhatsapp", event.target.value)} placeholder="98XXXXXXXX" aria-invalid={Boolean(errors.contactWhatsapp)} />
        </Field>
      </div>
      <section className="rounded-xl border border-white/10 bg-black/15 p-4 sm:p-5" aria-labelledby="tournament-sponsors-heading">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id="tournament-sponsors-heading" className="text-sm font-semibold text-white">Sponsors</h3>
            <p className="mt-1 text-xs text-zinc-500">Add a sponsor name, a logo, and an optional website or page link.</p>
          </div>
          <button
            type="button"
            className="btn"
            disabled={fields.sponsors.length >= 20 || pending || sponsorUploading !== null}
            onClick={() => setFields((current) => ({ ...current, sponsors: [...current.sponsors, { name: "", logoUrl: "", websiteUrl: "" }] }))}
          >
            Add sponsor
          </button>
        </div>
        {errors.sponsors ? <p className="mt-3 text-xs text-red-300" role="alert">{errors.sponsors}</p> : null}
        <div className="mt-3 space-y-3">
          {fields.sponsors.map((sponsor, index) => (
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
                  setFields((current) => ({ ...current, sponsors: current.sponsors.filter((_, itemIndex) => itemIndex !== index) }));
                  setSponsorUploadErrors({});
                }}
              >
                Remove
              </button>
              <div className="sm:col-span-2">
                <Field label="Website or page link" htmlFor={`sponsor-website-${index}`}>
                  <Input
                    id={`sponsor-website-${index}`}
                    name="sponsorWebsiteUrl"
                    type="url"
                    className={fieldClass}
                    value={sponsor.websiteUrl ?? ""}
                    onChange={(event) => updateSponsor(index, { websiteUrl: event.target.value })}
                    placeholder="https://"
                    inputMode="url"
                    spellCheck={false}
                    autoComplete="off"
                  />
                </Field>
              </div>
            </div>
          ))}
          {!fields.sponsors.length ? <p className="rounded-lg border border-dashed border-white/10 px-3 py-4 text-xs text-zinc-500">No sponsors added.</p> : null}
        </div>
      </section>
      <Field label="Description" htmlFor="description" error={errors.description}>
        <Textarea id="description" name="description" className={`${fieldClass} min-h-24 py-3`} value={fields.description} onChange={(event) => updateField("description", event.target.value)} aria-invalid={Boolean(errors.description)} />
      </Field>
      <label className="flex items-center gap-2 text-sm text-zinc-200">
        <input type="checkbox" name="featured" checked={fields.featured} onChange={(event) => updateField("featured", event.target.checked)} />
        Show on the home page
      </label>
      <div>
        <Button type="submit" disabled={pending || uploading || sponsorUploading !== null || Boolean(state.createdSlug)}>
          {pending || state.createdSlug ? "Saving…" : uploading || sponsorUploading !== null ? "Uploading…" : mode === "create" ? "Create tournament" : "Update tournament"}
        </Button>
      </div>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Discard this draft?"
        description="The saved tournament details on this browser will be removed. This cannot be undone."
        cancelLabel="Keep draft"
        confirmLabel="Discard draft"
        tone="danger"
        onConfirm={discardDraft}
      />
    </form>
  );
}
