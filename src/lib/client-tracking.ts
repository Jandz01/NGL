const DEVICE_KEY = "anon_device_id";

function randomId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `d_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getOrCreateDeviceId() {
  try {
    const existing = localStorage.getItem(DEVICE_KEY);
    if (existing) return existing;
    const id = randomId();
    localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    return randomId();
  }
}

export function getNetworkType() {
  try {
    const conn =
      (navigator as Navigator & {
        connection?: { effectiveType?: string; type?: string };
        mozConnection?: { effectiveType?: string; type?: string };
        webkitConnection?: { effectiveType?: string; type?: string };
      }).connection ||
      (navigator as Navigator & { mozConnection?: { effectiveType?: string; type?: string } })
        .mozConnection ||
      (navigator as Navigator & {
        webkitConnection?: { effectiveType?: string; type?: string };
      }).webkitConnection;

    if (!conn) return "unknown";

    const medium = (conn.type || "").toLowerCase();
    if (medium && medium !== "unknown" && medium !== "none") {
      if (medium === "cellular" || medium === "wimax") return "cellular";
      if (medium === "wifi") return "wifi";
      if (medium === "ethernet") return "ethernet";
      return medium;
    }

    const speed = (conn.effectiveType || "").toLowerCase();
    if (speed) return `speed:${speed}`;
    return "unknown";
  } catch {
    return "unknown";
  }
}

function readSourceHintFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    return (
      params.get("from") ||
      params.get("src") ||
      params.get("source") ||
      params.get("utm_source") ||
      null
    );
  } catch {
    return null;
  }
}

async function readClientDeviceHints() {
  const nav = navigator as Navigator & {
    userAgentData?: {
      getHighEntropyValues?: (hints: string[]) => Promise<{
        model?: string;
        platform?: string;
        platformVersion?: string;
        architecture?: string;
        bitness?: string;
        fullVersionList?: { brand: string; version: string }[];
      }>;
      mobile?: boolean;
      platform?: string;
    };
  };

  let model: string | null = null;
  let platformVersion: string | null = null;
  let platform: string | null = nav.userAgentData?.platform || null;

  try {
    if (nav.userAgentData?.getHighEntropyValues) {
      const values = await nav.userAgentData.getHighEntropyValues([
        "model",
        "platform",
        "platformVersion",
        "architecture",
        "bitness",
        "fullVersionList",
      ]);
      model = values.model || null;
      platform = values.platform || platform;
      platformVersion = values.platformVersion || null;
    }
  } catch {
    /* Safari / IG WebView often block high-entropy hints */
  }

  return {
    model,
    platform,
    platformVersion,
    devicePixelRatio: window.devicePixelRatio || 1,
    maxTouchPoints: navigator.maxTouchPoints || 0,
  };
}

export async function collectClientHints(options?: { askGps?: boolean }) {
  const referrer = document.referrer || null;
  const sourceHint = readSourceHintFromUrl();
  const deviceHints = await readClientDeviceHints();

  const hints: {
    deviceId: string;
    networkType: string;
    language: string;
    timezone: string;
    screenWidth: number;
    screenHeight: number;
    devicePixelRatio: number;
    maxTouchPoints: number;
    deviceModelHint: string | null;
    platformVersionHint: string | null;
    referrer: string | null;
    sourceHint: string | null;
    landingUrl: string;
    clientUserAgent: string;
    latitude?: number | null;
    longitude?: number | null;
  } = {
    deviceId: getOrCreateDeviceId(),
    networkType: getNetworkType(),
    language: navigator.language || "unknown",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "unknown",
    screenWidth: window.screen?.width || 0,
    screenHeight: window.screen?.height || 0,
    devicePixelRatio: deviceHints.devicePixelRatio,
    maxTouchPoints: deviceHints.maxTouchPoints,
    deviceModelHint: deviceHints.model,
    platformVersionHint: deviceHints.platformVersion,
    referrer,
    sourceHint,
    landingUrl: window.location.href,
    clientUserAgent: navigator.userAgent || "",
  };

  // Luôn thử lấy vị trí GPS nhanh (user có thể từ chối — fallback IP vẫn có)
  if (options?.askGps !== false && "geolocation" in navigator) {
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 2500,
          maximumAge: 120_000,
        });
      });
      hints.latitude = position.coords.latitude;
      hints.longitude = position.coords.longitude;
    } catch {
      /* denied / unavailable → dùng IP geo phía server */
    }
  }

  return hints;
}
