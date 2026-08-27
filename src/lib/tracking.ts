import { createHash } from "crypto";
import { UAParser } from "ua-parser-js";
import { resolveDeviceModel } from "./device-guess";

export type ClientHints = {
  deviceId?: string;
  networkType?: string;
  language?: string;
  timezone?: string;
  screenWidth?: number;
  screenHeight?: number;
  devicePixelRatio?: number;
  maxTouchPoints?: number;
  deviceModelHint?: string | null;
  platformVersionHint?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  referrer?: string | null;
  sourceHint?: string | null;
  landingUrl?: string | null;
  clientUserAgent?: string | null;
};

export type TrackingInfo = {
  ip: string;
  city: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  locationSource: "gps" | "ip" | null;
  osName: string | null;
  osVersion: string | null;
  browserName: string | null;
  browserVersion: string | null;
  deviceType: string | null;
  deviceVendor: string | null;
  deviceModel: string | null;
  networkType: string | null;
  isp: string | null;
  org: string | null;
  asName: string | null;
  platform: string;
  referrer: string | null;
  userAgent: string | null;
  language: string | null;
  timezone: string | null;
  screenWidth: number | null;
  screenHeight: number | null;
  senderFingerprint: string;
};

const SOCIAL_ALIASES: Record<string, string> = {
  ig: "instagram",
  instagram: "instagram",
  fb: "facebook",
  facebook: "facebook",
  threads: "threads",
  tiktok: "tiktok",
  tt: "tiktok",
  twitter: "twitter",
  x: "twitter",
  zalo: "zalo",
  snapchat: "snapchat",
  snap: "snapchat",
  youtube: "youtube",
  yt: "youtube",
  messenger: "messenger",
};

const BROWSER_ALIASES: Record<string, string> = {
  chrome: "chrome",
  "mobile chrome": "chrome",
  chromium: "chrome",
  "google chrome": "chrome",
  safari: "safari",
  "mobile safari": "safari",
  firefox: "firefox",
  "mobile firefox": "firefox",
  edge: "edge",
  "microsoft edge": "edge",
  opera: "opera",
  "opera gx": "opera",
  "samsung internet": "samsung",
  "samsung browser": "samsung",
  "android browser": "android_browser",
  "crios": "chrome",
  "fxios": "firefox",
  "edgios": "edge",
};

export function getClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return (
    headers.get("x-real-ip") ||
    headers.get("cf-connecting-ip") ||
    headers.get("true-client-ip") ||
    "unknown"
  );
}

function normalizeHint(raw?: string | null): string | null {
  if (!raw) return null;
  const key = raw.trim().toLowerCase();
  if (!key || key === "direct" || key === "unknown") return null;
  return SOCIAL_ALIASES[key] || BROWSER_ALIASES[key] || key;
}

function detectBrowserPlatform(userAgent?: string | null, browserName?: string | null) {
  const ua = (userAgent || "").toLowerCase();
  const fromName = normalizeHint(browserName);
  const browserKeys = [
    "chrome",
    "safari",
    "firefox",
    "edge",
    "opera",
    "samsung",
    "android_browser",
  ];
  if (fromName && (BROWSER_ALIASES[fromName] || browserKeys.includes(fromName))) {
    return BROWSER_ALIASES[fromName] || fromName;
  }

  // Electron / embedded shells
  if (ua.includes("electron")) return "chrome";

  // iOS Chrome uses CriOS, Firefox FxiOS, Edge EdgiOS
  if (ua.includes("edgios") || ua.includes("edg/")) return "edge";
  if (ua.includes("fxios") || ua.includes("firefox")) return "firefox";
  if (ua.includes("opr/") || ua.includes("opera")) return "opera";
  if (ua.includes("samsungbrowser")) return "samsung";
  if (ua.includes("crios") || (ua.includes("chrome") && !ua.includes("edg"))) return "chrome";
  // Safari must be after Chrome checks (Chrome UA also contains Safari)
  if (
    ua.includes("safari") &&
    !ua.includes("chrome") &&
    !ua.includes("chromium") &&
    !ua.includes("crios")
  ) {
    return "safari";
  }
  return null;
}

export function detectPlatform(input: {
  referrer?: string | null;
  userAgent?: string | null;
  sourceHint?: string | null;
  landingUrl?: string | null;
  browserName?: string | null;
}): string {
  const hint = normalizeHint(input.sourceHint);
  if (hint && SOCIAL_ALIASES[hint]) return SOCIAL_ALIASES[hint];
  if (hint && ["chrome", "safari", "firefox", "edge", "opera", "samsung", "android_browser"].includes(hint)) {
    return hint;
  }

  // Query params on landing URL: ?from=instagram&utm_source=facebook
  if (input.landingUrl) {
    try {
      const url = new URL(input.landingUrl, "http://localhost");
      const fromQuery =
        url.searchParams.get("from") ||
        url.searchParams.get("src") ||
        url.searchParams.get("source") ||
        url.searchParams.get("utm_source");
      const q = normalizeHint(fromQuery);
      if (q) {
        if (SOCIAL_ALIASES[q]) return SOCIAL_ALIASES[q];
        if (["chrome", "safari", "firefox", "edge", "opera", "samsung"].includes(q)) return q;
      }
    } catch {
      // ignore bad URL
    }
  }

  const ref = (input.referrer || "").toLowerCase();
  const ua = (input.userAgent || "").toLowerCase();

  if (
    ref.includes("instagram.com") ||
    ref.includes("l.instagram.com") ||
    ua.includes("instagram")
  ) {
    return "instagram";
  }
  if (
    ref.includes("threads.net") ||
    ref.includes("threads.com") ||
    ua.includes("threads")
  ) {
    return "threads";
  }
  if (
    ref.includes("facebook.com") ||
    ref.includes("fb.com") ||
    ref.includes("fb.me") ||
    ref.includes("l.facebook.com") ||
    ref.includes("lm.facebook.com") ||
    ref.includes("m.facebook.com") ||
    ua.includes("fban") ||
    ua.includes("fbav") ||
    ua.includes("fb_iab") ||
    ua.includes("facebook")
  ) {
    return "facebook";
  }
  if (ua.includes("messenger") || ref.includes("messenger.com")) {
    return "messenger";
  }
  if (ref.includes("tiktok.com") || ua.includes("tiktok") || ua.includes("bytedance") || ua.includes("musical_ly")) {
    return "tiktok";
  }
  if (
    ref.includes("twitter.com") ||
    ref.includes("x.com") ||
    ref.includes("t.co") ||
    ua.includes("twitter")
  ) {
    return "twitter";
  }
  if (ref.includes("zalo.me") || ua.includes("zalo")) {
    return "zalo";
  }
  if (ref.includes("snapchat.com") || ua.includes("snapchat")) {
    return "snapchat";
  }
  if (ref.includes("youtube.com") || ref.includes("youtu.be")) {
    return "youtube";
  }
  if (ref.includes("google.") || ref.includes("googleapis.com") || ref.includes("android-app://com.google.android.googlequicksearchbox")) {
    return "google";
  }

  // Known external referrer host → keep as other host label if useful
  if (ref && ref !== "direct") {
    try {
      const host = new URL(ref).hostname.replace(/^www\./, "");
      if (host && !host.includes("localhost") && !host.includes("127.0.0.1")) {
        // still prefer browser identity for clarity
        const browser = detectBrowserPlatform(input.userAgent, input.browserName);
        return browser || "other";
      }
    } catch {
      // ignore
    }
  }

  const browser = detectBrowserPlatform(input.userAgent, input.browserName);
  if (browser) return browser;

  return "direct";
}

function isPrivateIp(ip: string) {
  return (
    ip === "unknown" ||
    ip === "127.0.0.1" ||
    ip === "::1" ||
    ip === "localhost" ||
    ip.startsWith("192.168.") ||
    ip.startsWith("10.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  );
}

async function resolvePublicIp(ip: string): Promise<string> {
  if (!isPrivateIp(ip)) return ip;
  try {
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return ip;
    const data = (await res.json()) as { ip?: string };
    return data.ip || ip;
  } catch {
    return ip;
  }
}

export async function lookupIpLocation(ip: string): Promise<{
  city: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  isp: string | null;
  org: string | null;
  asName: string | null;
}> {
  const resolved = await resolvePublicIp(ip);
  const empty = {
    city: null,
    region: null,
    country: null,
    latitude: null,
    longitude: null,
    isp: null,
    org: null,
    asName: null,
  };

  try {
    const res = await fetch(
      `http://ip-api.com/json/${resolved}?fields=status,city,regionName,country,lat,lon,isp,org,as,asname,mobile,proxy,hosting`,
      { signal: AbortSignal.timeout(3500) }
    );
    const data = (await res.json()) as {
      status?: string;
      city?: string;
      regionName?: string;
      country?: string;
      lat?: number;
      lon?: number;
      isp?: string;
      org?: string;
      as?: string;
      asname?: string;
    };
    if (data.status === "success") {
      return {
        city: data.city || null,
        region: data.regionName || null,
        country: data.country || null,
        latitude: typeof data.lat === "number" ? data.lat : null,
        longitude: typeof data.lon === "number" ? data.lon : null,
        isp: data.isp || null,
        org: data.org || null,
        asName: data.asname || data.as || null,
      };
    }
  } catch {
    // fall through
  }

  try {
    const res = await fetch(`https://ipinfo.io/${resolved}/json`, {
      signal: AbortSignal.timeout(3500),
    });
    const data = (await res.json()) as {
      city?: string;
      region?: string;
      country?: string;
      loc?: string;
      org?: string;
    };
    let latitude: number | null = null;
    let longitude: number | null = null;
    if (data.loc) {
      const [lat, lon] = data.loc.split(",");
      latitude = Number(lat);
      longitude = Number(lon);
      if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
        latitude = null;
        longitude = null;
      }
    }
    return {
      city: data.city || null,
      region: data.region || null,
      country: data.country || null,
      latitude,
      longitude,
      isp: data.org || null,
      org: data.org || null,
      asName: data.org || null,
    };
  } catch {
    return empty;
  }
}

export function parseUserAgent(userAgent: string | null) {
  if (!userAgent) {
    return {
      osName: null,
      osVersion: null,
      browserName: null,
      browserVersion: null,
      deviceType: null,
      deviceVendor: null,
      deviceModel: null,
    };
  }

  const parser = new UAParser(userAgent);
  const result = parser.getResult();
  const deviceType =
    result.device.type ||
    (/(mobile|android|iphone)/i.test(userAgent) ? "mobile" : "desktop");

  // Manual fallbacks when UAParser misses browser (common with some WebViews)
  let browserName = result.browser.name || null;
  let browserVersion = result.browser.version || null;
  const ua = userAgent.toLowerCase();
  if (!browserName) {
    if (ua.includes("edgios") || ua.includes("edg/")) browserName = "Edge";
    else if (ua.includes("crios")) browserName = "Chrome";
    else if (ua.includes("fxios")) browserName = "Firefox";
    else if (ua.includes("samsungbrowser")) browserName = "Samsung Internet";
    else if (ua.includes("instagram")) browserName = "Instagram";
    else if (ua.includes("fban") || ua.includes("fbav")) browserName = "Facebook";
    else if (ua.includes("chrome")) browserName = "Chrome";
    else if (ua.includes("safari")) browserName = "Safari";
  }

  return {
    osName: result.os.name || null,
    osVersion: result.os.version || null,
    browserName,
    browserVersion,
    deviceType,
    deviceVendor: result.device.vendor || null,
    deviceModel: result.device.model || null,
  };
}

export function makeFingerprint(parts: {
  ip: string;
  deviceId?: string | null;
  userAgent?: string | null;
}) {
  const raw = `${parts.ip}|${parts.deviceId || "no-device"}|${(parts.userAgent || "").slice(0, 120)}`;
  return createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export async function buildTrackingInfo(
  headers: Headers,
  hints: ClientHints = {}
): Promise<TrackingInfo> {
  const ip = getClientIp(headers);
  const headerUa = headers.get("user-agent");
  const userAgent = hints.clientUserAgent || headerUa;

  // Prefer real document referrer from client; ignore placeholder "direct"
  const rawRef = hints.referrer;
  const referrer =
    rawRef && rawRef !== "direct"
      ? rawRef
      : headers.get("referer") || headers.get("referrer") || rawRef || null;

  const uaInfo = parseUserAgent(userAgent);
  const platform = detectPlatform({
    referrer,
    userAgent,
    sourceHint: hints.sourceHint,
    landingUrl: hints.landingUrl,
    browserName: uaInfo.browserName,
  });
  const geo = await lookupIpLocation(ip);

  const hasGps =
    typeof hints.latitude === "number" &&
    typeof hints.longitude === "number" &&
    !Number.isNaN(hints.latitude) &&
    !Number.isNaN(hints.longitude);

  // Client Hints platformVersion thường chi tiết hơn UA (vd 17.5.1)
  const osVersion =
    (hints.platformVersionHint && String(hints.platformVersionHint)) ||
    uaInfo.osVersion;

  const resolved = resolveDeviceModel({
    uaModel: uaInfo.deviceModel,
    uaVendor: uaInfo.deviceVendor,
    clientModel: hints.deviceModelHint,
    osName: uaInfo.osName,
    userAgent,
    screenWidth: hints.screenWidth,
    screenHeight: hints.screenHeight,
    devicePixelRatio: hints.devicePixelRatio,
  });

  return {
    ip,
    city: geo.city,
    region: geo.region,
    country: geo.country,
    latitude: hasGps ? hints.latitude! : geo.latitude,
    longitude: hasGps ? hints.longitude! : geo.longitude,
    locationSource: hasGps ? "gps" : geo.latitude != null ? "ip" : null,
    osName: uaInfo.osName,
    osVersion,
    browserName: uaInfo.browserName,
    browserVersion: uaInfo.browserVersion,
    deviceType: uaInfo.deviceType,
    deviceVendor: resolved.vendor || uaInfo.deviceVendor,
    deviceModel: resolved.model || uaInfo.deviceModel,
    networkType: hints.networkType || null,
    isp: geo.isp,
    org: geo.org,
    asName: geo.asName,
    platform,
    referrer,
    userAgent,
    language: hints.language || headers.get("accept-language")?.split(",")[0] || null,
    timezone: hints.timezone || null,
    screenWidth: hints.screenWidth ?? null,
    screenHeight: hints.screenHeight ?? null,
    senderFingerprint: makeFingerprint({
      ip,
      deviceId: hints.deviceId,
      userAgent,
    }),
  };
}
