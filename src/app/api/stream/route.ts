import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getEyes } from "@/lib/presence";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  let closed = false;
  let lastMessageCheck = new Date();
  let lastVisitCheck = new Date();
  let timer: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder();

      const send = (event: string, data: unknown) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      };

      send("ready", { serverTime: new Date().toISOString() });

      timer = setInterval(async () => {
        if (closed) return;
        try {
          const db = await getDb();
          const [messages, visits] = await Promise.all([
            db.message.findMany({
              where: {
                userId: user.id,
                createdAt: { gt: lastMessageCheck },
              },
              orderBy: { createdAt: "asc" },
            }),
            db.visit.findMany({
              where: {
                userId: user.id,
                createdAt: { gt: lastVisitCheck },
              },
              orderBy: { createdAt: "asc" },
            }),
          ]);

          if (messages.length > 0) {
            lastMessageCheck = messages[messages.length - 1].createdAt;
            send("messages", {
              messages,
              serverTime: new Date().toISOString(),
            });
          }

          if (visits.length > 0) {
            lastVisitCheck = visits[visits.length - 1].createdAt;
            send("visits", {
              visits,
              serverTime: new Date().toISOString(),
            });
          }

          const { eyes, viewers } = await getEyes(db, user.id);
          send("presence", {
            eyes,
            viewers,
            serverTime: new Date().toISOString(),
          });

          if (messages.length === 0 && visits.length === 0) {
            send("tick", { serverTime: new Date().toISOString() });
          }
        } catch (error) {
          console.error("SSE error", error);
        }
      }, 2000);
    },
    cancel() {
      closed = true;
      if (timer) clearInterval(timer);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
