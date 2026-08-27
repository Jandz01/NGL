export function platformLabel(platform?: string | null) {
  switch ((platform || "").toLowerCase()) {
    case "instagram":
      return "Instagram";
    case "facebook":
      return "Facebook";
    case "threads":
      return "Threads";
    case "tiktok":
      return "TikTok";
    case "twitter":
      return "X / Twitter";
    case "zalo":
      return "Zalo";
    case "snapchat":
      return "Snapchat";
    case "youtube":
      return "YouTube";
    case "messenger":
      return "Messenger";
    case "google":
      return "Google";
    case "chrome":
      return "Google Chrome";
    case "safari":
      return "Safari";
    case "firefox":
      return "Firefox";
    case "edge":
      return "Microsoft Edge";
    case "opera":
      return "Opera";
    case "samsung":
      return "Samsung Internet";
    case "android_browser":
      return "Android Browser";
    case "direct":
      return "Truy cập trực tiếp";
    case "other":
      return "Nguồn khác";
    default:
      return platform ? platform : "Không rõ";
  }
}

export function toSafeDate(value: string | Date | null | undefined) {
  if (!value) return null;
  const date = typeof value === "string" ? new Date(value) : value;
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return null;
  return date;
}

export function formatDateTime(value: string | Date | null | undefined) {
  const date = toSafeDate(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/** Giờ mở link kiểu 2:05 AM (múi giờ VN). */
export function formatOpenTime(value: string | Date | null | undefined) {
  const date = toSafeDate(value);
  if (!date) return "—";
  const time = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  const day = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
  return `${time} · ${day}`;
}

export function formatRelative(value: string | Date | null | undefined, now = new Date()) {
  const date = toSafeDate(value);
  if (!date) return "—";
  const diff = Math.max(0, now.getTime() - date.getTime());
  const sec = Math.floor(diff / 1000);
  if (sec < 10) return "vừa xong";
  if (sec < 60) return `${sec} giây trước`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} phút trước`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} giờ trước`;
  const day = Math.floor(hour / 24);
  return `${day} ngày trước`;
}

export function locationText(msg: {
  city?: string | null;
  region?: string | null;
  country?: string | null;
}) {
  return [msg.city, msg.region, msg.country].filter(Boolean).join(", ") || "Không rõ";
}

export function deviceText(msg: {
  deviceVendor?: string | null;
  deviceModel?: string | null;
  deviceType?: string | null;
  osName?: string | null;
  osVersion?: string | null;
}) {
  const device = [msg.deviceVendor, msg.deviceModel].filter(Boolean).join(" ");
  const os = [msg.osName, msg.osVersion].filter(Boolean).join(" ");
  return [device || msg.deviceType, os].filter(Boolean).join(" · ") || "Không rõ";
}

export function deviceOnlyText(msg: {
  deviceVendor?: string | null;
  deviceModel?: string | null;
  deviceType?: string | null;
}) {
  const device = [msg.deviceVendor, msg.deviceModel].filter(Boolean).join(" ");
  return device || msg.deviceType || "Không rõ";
}

export function osOnlyText(msg: {
  osName?: string | null;
  osVersion?: string | null;
}) {
  return [msg.osName, msg.osVersion].filter(Boolean).join(" ") || "Không rõ";
}

/** Nhà mạng / ISP từ IP — VD: VNPT, Viettel, FPT */
export function ispText(msg: {
  isp?: string | null;
  org?: string | null;
  asName?: string | null;
}) {
  return msg.isp || msg.org || msg.asName || "Không rõ";
}

/**
 * Loại kết nối trình duyệt — KHÔNG phải nhà mạng.
 * effectiveType "4g" thường hiện cả trên WiFi/cáp quang.
 */
export function connectionText(networkType?: string | null) {
  const raw = (networkType || "").toLowerCase();
  if (!raw || raw === "unknown") return "Không rõ";
  if (raw === "wifi") return "Wi‑Fi";
  if (raw === "ethernet") return "Ethernet / cáp";
  if (raw === "cellular" || raw === "wimax") return "Cellular (di động)";
  if (raw.startsWith("speed:")) {
    const speed = raw.replace("speed:", "").toUpperCase();
    return `Ước tính tốc độ ${speed} (không phải nhà mạng)`;
  }
  if (["4g", "3g", "2g", "slow-2g"].includes(raw)) {
    return `Ước tính tốc độ ${raw.toUpperCase()} (không phải nhà mạng)`;
  }
  return raw;
}
