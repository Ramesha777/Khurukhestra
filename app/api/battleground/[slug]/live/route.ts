import { createSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const tables = [
  "battleground_stages",
  "battleground_groups",
  "battleground_group_teams",
  "battleground_scoring_rules",
  "battleground_settings",
  "battleground_matches",
  "battleground_match_results",
  "live_streams",
] as const;

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return new Response("Not found", { status: 404 });

  const encoder = new TextEncoder();
  let closed = false;
  let cleanup = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`data: ${event}\n\n`));
        } catch {
          closed = true;
        }
      };

      let supabase: ReturnType<typeof createSupabase>;
      try {
        supabase = createSupabase();
      } catch {
        controller.close();
        return;
      }

      let channel = supabase.channel(`battleground-${slug}-${crypto.randomUUID()}`);
      for (const table of tables) {
        channel = channel.on("postgres_changes", { event: "*", schema: "public", table, filter: `tournament_id=eq.${slug}` }, () => send(table));
      }
      channel.subscribe();
      const ping = setInterval(() => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          closed = true;
        }
      }, 15000);

      cleanup = () => {
        clearInterval(ping);
        void supabase.removeChannel(channel);
      };
    },
    cancel() {
      closed = true;
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
