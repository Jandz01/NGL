import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { buildTrackingInfo, type ClientHints } from "@/lib/tracking";
import { touchPresence } from "@/lib/presence";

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

    await db.visit.create({
      data: {
        userId: user.id,
        ip: tracking.ip,
        city: tracking.city,
        region: tracking.region,
        country: tracking.country,
        osName: tracking.osName,
        browserName: tracking.browserName,
        deviceType: tracking.deviceType,
        networkType: tracking.networkType,
        isp: tracking.isp,
        org: tracking.org,
        asName: tracking.asName,
        platform: tracking.platform,
        referrer: tracking.referrer,
        userAgent: tracking.userAgent,
        language: tracking.language,
        timezone: tracking.timezone,
        senderFingerprint: tracking.senderFingerprint,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Track visit failed" }, { status: 500 });
  }
}
