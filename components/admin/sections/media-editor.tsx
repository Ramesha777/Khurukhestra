"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { fieldClass } from "@/lib/styles";
import { mediaCategories, mediaTypes } from "@/lib/tournaments/sections";
import type { MediaItem } from "@/lib/types";
import { EmptyRow, RemoveButton, SaveBar, SectionCard, labelClass, selectClass, useSectionSave } from "./shared";

type Row = { id: string; type: MediaItem["type"]; title: string; caption: string; category: MediaItem["category"]; url: string };

const typeCopy: Record<MediaItem["type"], string> = { photo: "Photo", video: "Video", poster: "Poster" };

export function MediaEditor({ slug, media }: { slug: string; media: MediaItem[] }) {
  const [rows, setRows] = useState<Row[]>(() => media.map((item) => ({ ...item, url: item.url ?? "" })));
  const [uploading, setUploading] = useState("");
  const [uploadError, setUploadError] = useState("");
  const form = useSectionSave(slug, "media");

  function update(id: string, patch: Partial<Row>) {
    form.touch();
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  async function upload(id: string, event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(id);
    setUploadError("");
    const body = new FormData();
    body.set("file", file);
    body.set("slug", `${slug}-media`);
    try {
      const response = await fetch("/api/admin/banner", { method: "POST", body });
      const payload = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !payload.url) {
        setUploadError(payload.error || "The image could not be uploaded.");
        return;
      }
      update(id, { url: payload.url });
    } catch {
      setUploadError("The image could not be uploaded.");
    } finally {
      setUploading("");
    }
  }

  return (
    <SectionCard
      title="Media"
      description="Add photos, posters, or video links."
    >
      {uploadError ? (
        <p className="mb-3 text-sm text-red-300" role="alert">
          {uploadError}
        </p>
      ) : null}
      <div className="grid gap-4">
        {rows.length ? (
          rows.map((row) => {
            const image = row.type !== "video" && /^https?:\/\//i.test(row.url.trim());
            return (
              <div key={row.id} className="grid gap-4 rounded-xl border border-white/10 bg-black/20 p-4 md:grid-cols-[180px_1fr]">
                <div className="relative h-32 overflow-hidden rounded-lg border border-dashed border-white/20 bg-[#090b10]">
                  {image ? (
                    <img src={row.url.trim()} alt="" className="size-full object-cover" />
                  ) : (
                    <p className="grid h-full place-items-center px-3 text-center text-xs text-zinc-500">{row.type === "video" ? "Video link" : "No image yet"}</p>
                  )}
                </div>
                <div className="grid gap-3">
                  <div className="grid gap-3 sm:grid-cols-[1fr_140px_150px]">
                    <label className={labelClass}>
                      Title
                      <Input className={fieldClass} value={row.title} onChange={(event) => update(row.id, { title: event.target.value })} />
                    </label>
                    <label className={labelClass}>
                      Type
                      <select className={selectClass} value={row.type} onChange={(event) => update(row.id, { type: event.target.value as Row["type"] })}>
                        {mediaTypes.map((type) => (
                          <option key={type} value={type}>
                            {typeCopy[type]}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className={labelClass}>
                      Category
                      <select className={selectClass} value={row.category} onChange={(event) => update(row.id, { category: event.target.value as Row["category"] })}>
                        {mediaCategories.map((category) => (
                          <option key={category}>{category}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className={labelClass}>
                    Caption
                    <Input className={fieldClass} value={row.caption} onChange={(event) => update(row.id, { caption: event.target.value })} />
                  </label>
                  <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto]">
                    <label className={labelClass}>
                      {row.type === "video" ? "Video link" : "Image link"}
                      <Input className={fieldClass} inputMode="url" placeholder="https://" value={row.url} onChange={(event) => update(row.id, { url: event.target.value })} />
                    </label>
                    <RemoveButton
                      label={`Remove ${row.title || "media item"}`}
                      onClick={() => {
                        form.touch();
                        setRows((current) => current.filter((item) => item.id !== row.id));
                      }}
                    />
                  </div>
                  {row.type !== "video" ? (
                    <label className={labelClass}>
                      {uploading === row.id ? "Uploading to storage…" : "Or upload a JPG, PNG, WEBP, or GIF. 8 MB maximum."}
                      <Input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        className={fieldClass}
                        disabled={Boolean(uploading) || form.pending}
                        onChange={(event) => upload(row.id, event)}
                      />
                    </label>
                  ) : null}
                </div>
              </div>
            );
          })
        ) : (
          <EmptyRow>No media yet. Add a photo, poster, or video link.</EmptyRow>
        )}
      </div>
      <SaveBar label="Save media" pending={form.pending} error={form.error} saved={form.saved} onSave={() => form.save(rows)}>
        <button
          type="button"
          className="btn"
          onClick={() => {
            form.touch();
            setRows((current) => [...current, { id: crypto.randomUUID(), type: "photo", title: "", caption: "", category: "Gallery", url: "" }]);
          }}
        >
          Add media
        </button>
      </SaveBar>
    </SectionCard>
  );
}
