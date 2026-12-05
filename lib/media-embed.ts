export type VideoEmbed =
  | { kind: "iframe"; src: string }
  | { kind: "video"; src: string };

const VIDEO_FILE = /\.(mp4|webm|ogg|m3u8)(?:$|[?#])/i;

/** Turns common watch/live links into player URLs and leaves direct video files native. */
export function getVideoEmbed(rawUrl: string, parentHost?: string): VideoEmbed | null {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  const youtubeId =
    host === "youtu.be"
      ? url.pathname.split("/").filter(Boolean)[0]
      : host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com"
        ? url.searchParams.get("v") ?? url.pathname.match(/^\/(?:live|embed|shorts)\/([^/?]+)/)?.[1]
        : null;
  if (youtubeId && /^[\w-]{6,}$/.test(youtubeId)) {
    return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${youtubeId}` };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const id = url.pathname.match(/(?:video\/)?(\d+)/)?.[1];
    if (id) return { kind: "iframe", src: `https://player.vimeo.com/video/${id}` };
  }

  if (host === "twitch.tv" || host === "www.twitch.tv" || host === "clips.twitch.tv") {
    const path = url.pathname.split("/").filter(Boolean);
    const isClip = host === "clips.twitch.tv" || path[0] === "clip";
    const clip = host === "clips.twitch.tv" ? path[0] : path[1];
    const src = isClip
      ? `https://clips.twitch.tv/embed?clip=${encodeURIComponent(clip ?? "")}`
      : `https://player.twitch.tv/?channel=${encodeURIComponent(path[0] ?? "")}`;
    if (parentHost) {
      const embed = new URL(src);
      embed.searchParams.set("parent", parentHost);
      return { kind: "iframe", src: embed.toString() };
    }
    return { kind: "iframe", src };
  }

  if (VIDEO_FILE.test(url.pathname + url.search)) return { kind: "video", src: url.toString() };
  // Keep other valid video platforms in-page too. Providers that block framing
  // may still refuse the embed, but the tournament page never redirects away.
  return { kind: "iframe", src: url.toString() };
}
