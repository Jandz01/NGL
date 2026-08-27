import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

const MAX_DATA_URL = 1_200_000;

function cleanUrl(value: unknown, allowData: boolean) {
  if (value === null) return null;
  if (typeof value !== "string") return undefined;
  const v = value.trim();
  if (!v) return null;
  if (v.startsWith("https://") || v.startsWith("http://") || v.startsWith("/api/media/")) {
    return v.slice(0, 2000);
  }
  if (allowData && v.startsWith("data:")) {
    if (v.length > MAX_DATA_URL) {
      throw new Error("File quá lớn. Hãy upload qua máy chủ (KV) thay vì dán data URL.");
    }
    return v;
  }
  throw new Error("URL không hợp lệ.");
}

function numOrUndef(value: unknown, min: number, max: number) {
  if (value === undefined) return undefined;
  if (value === null) return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return undefined;
  return Math.min(max, Math.max(min, n));
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const db = await getDb();

    const displayName = String(body.displayName ?? user.displayName)
      .trim()
      .slice(0, 40);
    const prompt = String(body.prompt ?? user.prompt).trim().slice(0, 120);

    const avatarUrl = cleanUrl(body.avatarUrl, true);
    const backgroundUrl = cleanUrl(body.backgroundUrl, true);
    const musicUrl = cleanUrl(body.musicUrl, true);
    const musicCoverUrl = cleanUrl(body.musicCoverUrl, true);

    const musicTitle =
      body.musicTitle === null
        ? null
        : body.musicTitle !== undefined
          ? String(body.musicTitle).trim().slice(0, 80)
          : undefined;

    const musicMode =
      body.musicMode === "clip" || body.musicMode === "full"
        ? body.musicMode
        : undefined;

    let musicStartSec: number | null | undefined = undefined;
    let musicEndSec: number | null | undefined = undefined;
    if (body.musicStartSec !== undefined) {
      musicStartSec = Math.max(0, Number(body.musicStartSec) || 0);
    }
    if (body.musicEndSec !== undefined) {
      musicEndSec =
        body.musicEndSec === null || body.musicEndSec === ""
          ? null
          : Math.max(0, Number(body.musicEndSec) || 0);
    }

    if (
      musicMode === "clip" &&
      typeof musicStartSec === "number" &&
      typeof musicEndSec === "number" &&
      musicEndSec <= musicStartSec
    ) {
      return NextResponse.json(
        { error: "Đoạn nhạc: thời điểm kết thúc phải sau lúc bắt đầu." },
        { status: 400 }
      );
    }

    const updated = await db.user.update({
      where: { id: user.id },
      data: {
        displayName,
        prompt,
        ...(avatarUrl !== undefined ? { avatarUrl } : {}),
        ...(backgroundUrl !== undefined ? { backgroundUrl } : {}),
        ...(musicUrl !== undefined ? { musicUrl } : {}),
        ...(musicTitle !== undefined ? { musicTitle } : {}),
        ...(musicCoverUrl !== undefined ? { musicCoverUrl } : {}),
        ...(musicMode !== undefined ? { musicMode } : {}),
        ...(musicStartSec !== undefined ? { musicStartSec } : {}),
        ...(musicEndSec !== undefined ? { musicEndSec } : {}),
        ...(numOrUndef(body.avatarPosX, 0, 100) !== undefined
          ? { avatarPosX: numOrUndef(body.avatarPosX, 0, 100)! }
          : {}),
        ...(numOrUndef(body.avatarPosY, 0, 100) !== undefined
          ? { avatarPosY: numOrUndef(body.avatarPosY, 0, 100)! }
          : {}),
        ...(numOrUndef(body.avatarZoom, 1, 2.5) !== undefined
          ? { avatarZoom: numOrUndef(body.avatarZoom, 1, 2.5)! }
          : {}),
        ...(numOrUndef(body.bgPosX, 0, 100) !== undefined
          ? { bgPosX: numOrUndef(body.bgPosX, 0, 100)! }
          : {}),
        ...(numOrUndef(body.bgPosY, 0, 100) !== undefined
          ? { bgPosY: numOrUndef(body.bgPosY, 0, 100)! }
          : {}),
        ...(numOrUndef(body.bgZoom, 1, 2.5) !== undefined
          ? { bgZoom: numOrUndef(body.bgZoom, 1, 2.5)! }
          : {}),
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Cập nhật thất bại";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
