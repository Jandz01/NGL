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

/**
 * Browser Network Information API:
 * - connection.type = wifi | cellular | ethernet (real medium when available)
 * - connection.effectiveType = 4g/3g (speed estimate — often "4g" even on WiFi/VNPT fiber)
 * Prefer type; only fall back to effectiveType with a clear label.
 */
export function getNetworkType() {
  try {
    const conn = (
      navigator as Navigator & {
        connection?: {
          effectiveType?: string;
          type?: string;
          downlink?: number;
          saveData?: boolean;
        };
        mozConnection?: { effectiveType?: string; type?: string };
        webkitConnection?: { effectiveType?: string; type?: string };
      }
    ).connection ||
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
    if (speed) return `speed:${speed}`; // e.g. speed:4g — NOT ISP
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

export async function collectClientHints(options?: { askGps?: boolean }) {
  const referrer = document.referrer || null;
  const sourceHint = readSourceHintFromUrl();

  const hints: {
    deviceId: string;
    networkType: string;
    language: string;
    timezone: string;
    screenWidth: number;
    screenHeight: number;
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
    referrer,
    sourceHint,
    landingUrl: window.location.href,
    clientUserAgent: navigator.userAgent || "",
  };

  if (options?.askGps && "geolocation" in navigator) {
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 4000,
          maximumAge: 60_000,
        });
      });
      hints.latitude = position.coords.latitude;
      hints.longitude = position.coords.longitude;
    } catch {
      // user denied or unavailable
    }
  }

  return hints;
}
