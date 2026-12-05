import { z } from "zod";

export const streamPlatforms = ["youtube", "facebook", "twitch", "kick", "trovo"] as const;
export type StreamPlatform = (typeof streamPlatforms)[number];
export type LiveStream = {
  id: string;
  tournamentId: string | null;
  matchId: string | null;
  platform: StreamPlatform;
  streamUrl: string;
  embedUrl: string;
  isLive: boolean;
};

export const liveStreamSchema = z.object({
  tournamentId: z.string().min(1),
  matchId: z.string().uuid().optional().or(z.literal("")),
  platform: z.enum(streamPlatforms),
  streamUrl: z.string().trim().url("Enter a valid stream URL.").max(600),
  isLive: z.boolean(),
});

const hosts: Record<StreamPlatform, string[]> = {
  youtube: ["youtube.com", "youtu.be", "youtube-nocookie.com"],
  facebook: ["facebook.com", "fb.watch"],
  twitch: ["twitch.tv"],
  kick: ["kick.com"],
  trovo: ["trovo.live"],
};

export function getStreamEmbedUrl(platform: StreamPlatform, raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  if (!hosts[platform].some((allowed) => host === allowed || host.endsWith(`.${allowed}`))) return null;
  const path = url.pathname.split("/").filter(Boolean);

  if (platform === "youtube") {
    const kindIndex = path.findIndex((part) => ["live", "embed", "shorts"].includes(part));
    const id = host === "youtu.be" ? path[0] : url.searchParams.get("v") ?? (kindIndex >= 0 ? path[kindIndex + 1] : undefined);
    if (id && /^[\w-]{6,}$/.test(id)) return `https://www.youtube-nocookie.com/embed/${id}`;
    return null;
  }
  if (platform === "twitch") {
    if (host === "clips.twitch.tv") return `https://clips.twitch.tv/embed?clip=${encodeURIComponent(path[0] ?? "")}`;
    if (path[0] === "videos" && path[1]) return `https://player.twitch.tv/?video=${encodeURIComponent(path[1])}`;
    if (path[0] === "clip" && path[1]) return `https://clips.twitch.tv/embed?clip=${encodeURIComponent(path[1])}`;
    if (path[0]) return `https://player.twitch.tv/?channel=${encodeURIComponent(path[0])}`;
    return null;
  }
  if (platform === "kick") return path[0] ? `https://player.kick.com/${encodeURIComponent(path[0])}` : null;
  if (platform === "trovo") return path[0] ? `https://www.trovo.live/embed/player?streamername=${encodeURIComponent(path[0])}` : null;
  const embed = new URL("https://www.facebook.com/plugins/video.php");
  embed.searchParams.set("href", url.toString());
  embed.searchParams.set("show_text", "false");
  embed.searchParams.set("autoplay", "false");
  return embed.toString();
}

export function streamPlatformLabel(platform: StreamPlatform) {
  return { youtube: "YouTube", facebook: "Facebook Gaming", twitch: "Twitch", kick: "Kick", trovo: "Trovo" }[platform];
}

export function mapLiveStream(row: { id: string; tournament_id: string | null; match_id: string | null; platform: StreamPlatform; stream_url: string; embed_url: string; is_live: boolean }): LiveStream {
  return { id: row.id, tournamentId: row.tournament_id, matchId: row.match_id, platform: row.platform, streamUrl: row.stream_url, embedUrl: row.embed_url, isLive: row.is_live };
}
