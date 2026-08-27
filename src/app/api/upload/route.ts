import { NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

// KV max value ~25MB. 20MB ≈ đủ nhạc 6 phút bitrate cao (320kbps).
const MAX = {
  avatar: 1_500_000,
  background: 2_500_000,
  cover: 1_500_000,
  music: 20_000_000,
} as const;

const ALLOWED: Record<keyof typeof MAX, RegExp> = {
  avatar: /^image\/(jpeg|jpg|png|webp|gif)$/i,
  background: /^image\/(jpeg|jpg|png|webp|gif)$/i,
  cover: /^image\/(jpeg|jpg|png|webp|gif)$/i,
  music: /^audio\/(mpeg|mp3|mp4|aac|wav|x-m4a|m4a|ogg|webm)$/i,
};

function newKey(userId: string, kind: string, ext: string) {
  const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `u/${userId}/${kind}-${id}.${ext}`;
}

function extFromMime(mime: string, filename: string) {
  const fromName = filename.split(".").pop()?.toLowerCase();
  if (fromName && fromName.length <= 5) return fromName;
  if (mime.includes("png")) return "png";
  if (mime.includes("webp")) return "webp";
  if (mime.includes("gif")) return "gif";
  if (mime.includes("wav")) return "wav";
  if (mime.includes("ogg")) return "ogg";
  if (mime.includes("mp4") || mime.includes("m4a") || mime.includes("aac")) return "m4a";
  if (mime.includes("mpeg") || mime.includes("mp3")) return "mp3";
  return "bin";
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { env } = await getCloudflareContext({ async: true });
    const media = (env as { MEDIA?: { put: Function } }).MEDIA as
      | {
          put: (
            key: string,
            value: ArrayBuffer,
            options?: { metadata?: Record<string, string> }
          ) => Promise<void>;
        }
      | undefined;
    if (!media) {
      return NextResponse.json(
        { error: "MEDIA KV chưa sẵn sàng. Deploy lại worker sau khi gắn KV." },
        { status: 503 }
      );
    }

    const form = await req.formData();
    const kindRaw = String(form.get("kind") || "");
    const kind = kindRaw as keyof typeof MAX;
    if (!MAX[kind]) {
      return NextResponse.json(
        { error: "kind phải là avatar | background | cover | music" },
        { status: 400 }
      );
    }

    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Thiếu file" }, { status: 400 });
    }

    const mime = file.type || "application/octet-stream";
    if (!ALLOWED[kind].test(mime) && kind !== "music") {
      return NextResponse.json({ error: `Loại file không hỗ trợ: ${mime}` }, { status: 400 });
    }
    if (kind === "music" && !ALLOWED.music.test(mime) && !/\.(mp3|m4a|aac|wav|ogg)$/i.test(file.name)) {
      return NextResponse.json({ error: `Loại audio không hỗ trợ: ${mime}` }, { status: 400 });
    }

    if (file.size > MAX[kind]) {
      const mb = (MAX[kind] / 1024 / 1024).toFixed(0);
      return NextResponse.json(
        {
          error:
            kind === "music"
              ? `File nhạc quá lớn (tối đa ${mb}MB ≈ 6 phút). Hãy export MP3 128–192kbps.`
              : `File quá lớn (tối đa ${mb}MB).`,
        },
        { status: 400 }
      );
    }

    const ext = extFromMime(mime, file.name);
    const key = newKey(user.id, kind, ext);
    const buffer = await file.arrayBuffer();

    await media.put(key, buffer, {
      metadata: {
        contentType: mime.startsWith("audio/") ? mime : mime,
        userId: user.id,
        kind,
        filename: file.name.slice(0, 120),
        size: String(buffer.byteLength),
      },
    });

    const url = `/api/media/${key.split("/").map(encodeURIComponent).join("/")}`;
    return NextResponse.json({
      ok: true,
      key,
      url,
      contentType: mime,
      size: buffer.byteLength,
      name: file.name,
    });
  } catch (error) {
    console.error("upload error", error);
    return NextResponse.json({ error: "Upload thất bại" }, { status: 500 });
  }
}
