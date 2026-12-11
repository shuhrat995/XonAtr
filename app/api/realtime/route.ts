import { currentAdmin } from "@/lib/auth-server";
import { REALTIME_CHANNELS, createRealtimeListener } from "@/lib/realtime";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

/**
 * Admin panel uchun Server-Sent Events oqimi. Postgres LISTEN/NOTIFY orqali
 * buyurtma, mahsulot va mijoz o'zgarishlari darhol yetkaziladi.
 */
export async function GET(request: Request) {
  if (!(await currentAdmin())) {
    return new Response("Avtorizatsiya talab qilinadi", { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  let listener: ReturnType<typeof createRealtimeListener>;
  try {
    listener = createRealtimeListener();
  } catch {
    return new Response("Real vaqt xizmati mavjud emas", { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const encoder = new TextEncoder();
  const cleanups: Array<() => void> = [];
  let closed = false;

  const runCleanups = () => {
    const pending = cleanups.splice(0, cleanups.length);
    for (const fn of pending) {
      try {
        fn();
      } catch {
        /* tozalashda xato muhim emas */
      }
    }
  };

  cleanups.push(() => {
    void listener.end({ timeout: 3 }).catch(() => undefined);
  });

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: string, data: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`event: ${event}\ndata: ${data}\n\n`));
        } catch {
          closed = true;
        }
      };

      send("ready", JSON.stringify({ at: Date.now() }));

      for (const channel of REALTIME_CHANNELS) {
        try {
          const meta = await listener.listen(channel, (payload) => {
            send("change", JSON.stringify({ channel, payload }));
          });
          cleanups.push(() => {
            void meta.unlisten().catch(() => undefined);
          });
        } catch (err) {
          console.error("realtime_listen_failed", channel, err);
        }
      }

      const heartbeat = setInterval(() => send("ping", String(Date.now())), 20_000);
      cleanups.push(() => clearInterval(heartbeat));

      const onAbort = () => {
        if (closed) return;
        closed = true;
        runCleanups();
        try {
          controller.close();
        } catch {
          /* oqim allaqachon yopilgan */
        }
      };
      request.signal.addEventListener("abort", onAbort);
      cleanups.push(() => request.signal.removeEventListener("abort", onAbort));
    },
    cancel() {
      closed = true;
      runCleanups();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
