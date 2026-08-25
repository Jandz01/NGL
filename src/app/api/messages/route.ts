import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { buildTrackingInfo, type ClientHints } from "@/lib/tracking";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const username = String(body.username || "")
      .trim()
      .toLowerCase();
    const content = String(body.content || "").trim();
    const hints = (body.hints || {}) as ClientHints;
    const db = await getDb();

    if (!username || !content) {
      return NextResponse.json(
        { error: "Thiếu username hoặc nội dung." },
        { status: 400 }
      );
    }
    if (content.length > 1000) {
      return NextResponse.json(
        { error: "Tin nhắn tối đa 1000 ký tự." },
        { status: 400 }
      );
    }

    const user = await db.user.findUnique({ where: { username } });
    if (!user) {
      return NextResponse.json(
        { error: "Không tìm thấy người nhận." },
        { status: 404 }
      );
    }

    const tracking = await buildTrackingInfo(req.headers, hints);

    const message = await db.message.create({
      data: {
        userId: user.id,
        content,
        ip: tracking.ip,
        city: tracking.city,
        region: tracking.region,
        country: tracking.country,
        latitude: tracking.latitude,
        longitude: tracking.longitude,
        locationSource: tracking.locationSource,
        osName: tracking.osName,
        osVersion: tracking.osVersion,
        browserName: tracking.browserName,
        browserVersion: tracking.browserVersion,
        deviceType: tracking.deviceType,
        deviceVendor: tracking.deviceVendor,
        deviceModel: tracking.deviceModel,
        networkType: tracking.networkType,
        isp: tracking.isp,
        org: tracking.org,
        asName: tracking.asName,
        platform: tracking.platform,
        referrer: tracking.referrer,
        userAgent: tracking.userAgent,
        language: tracking.language,
        timezone: tracking.timezone,
        screenWidth: tracking.screenWidth,
        screenHeight: tracking.screenHeight,
        senderFingerprint: tracking.senderFingerprint,
      },
    });

    return NextResponse.json({
      ok: true,
      id: message.id,
      createdAt: message.createdAt,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Gửi tin thất bại." }, { status: 500 });
  }
}
