import { AppError, jsonError } from "@/lib/errors";
import { publish, subscribe, type LensPacket, type LensRole } from "@/lib/lens-hub";
import { apiCopy } from "@/lib/studio-copy";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
/** Close SSE cleanly before the platform kills the function (avoids 300s timeout noise). */
export const maxDuration = 300;

const SSE_SOFT_CLOSE_MS = 270_000;

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const role = new URL(request.url).searchParams.get("role") as LensRole | null;
    if (role !== "kiosk" && role !== "lens") throw new AppError(400, apiCopy.missingRole, "ROLE");

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      start(controller) {
        let closed = false;
        let stop: () => void = () => {};
        const timers: {
          ping?: ReturnType<typeof setInterval>;
          softClose?: ReturnType<typeof setTimeout>;
        } = {};

        const close = () => {
          if (closed) return;
          closed = true;
          if (timers.ping) clearInterval(timers.ping);
          if (timers.softClose) clearTimeout(timers.softClose);
          stop();
          try {
            controller.close();
          } catch {
            // already closed
          }
        };

        const send = (packet: LensPacket) => {
          if (closed) return;
          try {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(packet)}\n\n`));
          } catch {
            // closed
          }
        };
        try {
          controller.enqueue(encoder.encode(":ok\n\n"));
        } catch {
          // closed immediately
        }
        stop = subscribe(token, role, send);
        timers.ping = setInterval(() => {
          if (closed) return;
          try {
            controller.enqueue(encoder.encode(":ping\n\n"));
          } catch {
            if (timers.ping) clearInterval(timers.ping);
          }
        }, 15000);
        timers.softClose = setTimeout(() => {
          // Soft-close before Vercel hard-timeout so clients reconnect cleanly.
          if (!closed) {
            try {
              controller.enqueue(encoder.encode(":reconnect\n\n"));
            } catch {
              /* ignore */
            }
          }
          close();
        }, SSE_SOFT_CLOSE_MS);
        request.signal.addEventListener("abort", close);
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const { token } = await params;
    const packet = (await request.json()) as LensPacket;
    if (!packet?.type || (packet.from !== "kiosk" && packet.from !== "lens")) {
      throw new AppError(400, apiCopy.invalidPacket, "PACKET");
    }
    publish(token, packet);
    return Response.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
