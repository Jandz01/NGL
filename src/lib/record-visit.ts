import { getDb } from "@/lib/db";
import { isBotUserAgent } from "@/lib/bots";
import { buildTrackingInfo, type ClientHints } from "@/lib/tracking";
import { touchPresence } from "@/lib/presence";

/**
 * Mỗi lần mở / refresh trang = 1 lượt mở mới.
 * Không dedupe (trừ bot crawler).
 */
export async function recordVisit(
  usernameRaw: string,
  headers: Headers,
  hints: ClientHints = {}
) {
  const username = usernameRaw.trim().toLowerCase();
  if (!username) return { ok: false as const, error: "missing_username", created: false };

  const tracking = await buildTrackingInfo(headers, hints);

  if (isBotUserAgent(tracking.userAgent)) {
    return { ok: true as const, skipped: "bot" as const, created: false, tracking };
  }

  const db = await getDb();
  const user = await db.user.findUnique({ where: { username } });
  if (!user) return { ok: false as const, error: "not_found", created: false };

  await touchPresence(db, user.id, tracking.senderFingerprint, tracking.platform);

  const visit = await db.visit.create({
    data: {
      userId: user.id,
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

  return { ok: true as const, created: true, visit, tracking };
}
