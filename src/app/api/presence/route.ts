import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { buildTrackingInfo, type ClientHints } from "@/lib/tracking";
import { touchPresence, getEyes } from "@/lib/presence";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "")
      .trim()
      .toLowerCase();
    const hints = (body.hints || {}) as ClientHints;
    const db = await getDb();

    if (!username) {
      return NextResponse.json({ error: "Thiếu username." }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { username } });
    if (!user) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const tracking = await buildTrackingInfo(req.headers, hints);
    await touchPresence(db, user.id, tracking.senderFingerprint, tracking.platform);
    const { eyes } = await getEyes(db, user.id);

    return NextResponse.json({ ok: true, eyes });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Presence failed" }, { status: 500 });
  }
}
