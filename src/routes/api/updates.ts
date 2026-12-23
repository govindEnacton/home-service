import { createFileRoute } from "@tanstack/react-router";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { notification } from "@/db/schema";
import { getActiveSession } from "@/lib/auth";

export const Route = createFileRoute("/api/updates")({
  server: { handlers: {
    GET: async ({ request }) => {
      const session = await getActiveSession(request.headers);
      if (!session) return new Response(null, { status: 401 });
      const recipientId = session.user.id;
      let timer: ReturnType<typeof setInterval> | undefined;
      let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
      let stopped = false;
      const stop = () => {
        if (timer) clearInterval(timer);
        if (reconnectTimer) clearTimeout(reconnectTimer);
        stopped = true;
        request.signal.removeEventListener("abort", stop);
      };
      const encoder = new TextEncoder();
      const stream = new ReadableStream<Uint8Array>({
        start(controller) {
          let previous = "";
          let checking = false;
          async function tick() {
            if (checking || stopped) return;
            checking = true;
            try {
              const [state] = await db.select({ count: sql<string>`count(*)`, read: sql<string>`count(${notification.readAt})` })
                .from(notification).where(eq(notification.recipientId, recipientId));
              if (stopped) return;
              const key = `${state.count}:${state.read}`;
              controller.enqueue(encoder.encode(key === previous ? ": keepalive\n\n" : "event: workspace\ndata: update\n\n"));
              previous = key;
            } catch {
              if (!stopped) controller.close();
              stop();
            } finally {
              checking = false;
            }
          }
          if (request.signal.aborted) { stop(); controller.close(); return; }
          request.signal.addEventListener("abort", stop, { once: true });
          timer = setInterval(() => void tick(), 1_500);
          // Close cleanly before a hosted function times out so EventSource can reconnect.
          reconnectTimer = setTimeout(() => {
            if (!stopped) controller.close();
            stop();
          }, 50_000);
          void tick();
        },
        cancel: stop,
      });
      return new Response(stream, { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" } });
    },
  } },
});
