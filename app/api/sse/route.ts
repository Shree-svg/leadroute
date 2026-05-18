import { NextRequest } from "next/server";
import { onLeadUpdate } from "@/lib/events";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      // Send initial ping so client knows connection is open
      controller.enqueue(encoder.encode("data: connected\n\n"));

      const unsubscribe = onLeadUpdate(() => {
        try {
          controller.enqueue(encoder.encode("data: update\n\n"));
        } catch {
          // client disconnected
        }
      });

      // Clean up when client closes the connection
      req.signal.addEventListener("abort", () => {
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
