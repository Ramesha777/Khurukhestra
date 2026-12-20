"use client";

import { useActionState } from "react";
import { saveLiveStreamAction, type LiveStreamActionState } from "@/app/admin/tournaments/live-stream-actions";
import type { LiveStream, StreamPlatform } from "@/lib/live-streams";
import { streamPlatformLabel, streamPlatforms } from "@/lib/live-streams";
import { Input } from "@/components/ui/input";
import { SuccessNotice } from "@/components/notice-popup";
import { SectionCard, labelClass, selectClass } from "./shared";

const initial: LiveStreamActionState = { error: "", ok: false };

export function LiveStreamEditor({ tournamentId, matchId = "", stream }: { tournamentId: string; matchId?: string; stream?: LiveStream | null }) {
  const [state, action, pending] = useActionState(saveLiveStreamAction, initial);
  return (
    <form action={action}>
      <SectionCard title="Live Stream" description="Paste the URL and enable Live to publish it.">
        <input type="hidden" name="tournamentId" value={tournamentId} />
        <input type="hidden" name="matchId" value={matchId} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Platform
            <select className={selectClass} name="platform" defaultValue={stream?.platform ?? "youtube"}>
              {streamPlatforms.map((platform: StreamPlatform) => <option key={platform} value={platform}>{streamPlatformLabel(platform)}</option>)}
            </select>
          </label>
          <label className={labelClass}>
            Stream URL
            <Input className="h-11 border-white/15 bg-white/[0.03] text-white" type="url" name="streamUrl" required maxLength={600} placeholder="https://youtube.com/watch?v=..." defaultValue={stream?.streamUrl ?? ""} />
          </label>
        </div>
        <label className="mt-4 flex w-fit cursor-pointer items-center gap-2 text-sm text-white">
          <input type="checkbox" name="isLive" defaultChecked={stream?.isLive ?? false} className="size-4 accent-red-500" />
          Live
        </label>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? "Saving…" : "Save stream"}</button>
          {state.error ? <p className="text-sm text-red-300" role="alert">{state.error}</p> : null}
          <SuccessNotice active={state.ok && !pending} title="Stream saved" message="The public page now shows this when Live is enabled." />
        </div>
      </SectionCard>
    </form>
  );
}
