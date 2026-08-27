import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ key: string[] }> };

export async function GET(req: Request, context: Ctx) {
  try {
    const { key: parts } = await context.params;
    const key = (parts || []).map(decodeURIComponent).join("/");
    if (!key || key.includes("..") || !key.startsWith("u/")) {
      return NextResponse.json({ error: "Invalid key" }, { status: 400 });
    }

    const { env } = await getCloudflareContext({ async: true });
    const media = (
      env as {
        MEDIA?: {
          getWithMetadata: (
            key: string,
            options: { type: "arrayBuffer" }
          ) => Promise<{
            value: ArrayBuffer | null;
            metadata: { contentType?: string; size?: string } | null;
          } | null>;
        };
      }
    ).MEDIA;
    if (!media) {
      return NextResponse.json({ error: "MEDIA unavailable" }, { status: 503 });
    }

    const obj = await media.getWithMetadata(key, {
      type: "arrayBuffer",
    });

    if (!obj || !obj.value) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const bytes = obj.value;
    const total = bytes.byteLength;
    const contentType = obj.metadata?.contentType || "application/octet-stream";
    const range = req.headers.get("range");

    // Hỗ trợ Range — giúp trình duyệt đọc đúng thời lượng MP3 đầy đủ
    if (range) {
      const m = /^bytes=(\d*)-(\d*)$/i.exec(range);
      if (m) {
        const start = m[1] ? Number(m[1]) : 0;
        const end = m[2] ? Number(m[2]) : total - 1;
        if (
          Number.isFinite(start) &&
          Number.isFinite(end) &&
          start >= 0 &&
          end >= start &&
          start < total
        ) {
          const safeEnd = Math.min(end, total - 1);
          const slice = bytes.slice(start, safeEnd + 1);
          return new NextResponse(slice, {
            status: 206,
            headers: {
              "Content-Type": contentType,
              "Content-Length": String(slice.byteLength),
              "Content-Range": `bytes ${start}-${safeEnd}/${total}`,
              "Accept-Ranges": "bytes",
              "Cache-Control": "public, max-age=31536000, immutable",
            },
          });
        }
      }
    }

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(total),
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    console.error("media get error", error);
    return NextResponse.json({ error: "Read failed" }, { status: 500 });
  }
}
