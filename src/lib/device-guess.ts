/**
 * Nhận diện thiết bị. iPhone: chỉ ghi model khi chắc; không chắc → "iPhone".
 */

/** Samsung model code → tên thương mại (phổ biến) */
const SAMSUNG_MAP: Record<string, string> = {
  "SM-S918": "Galaxy S23 Ultra",
  "SM-S916": "Galaxy S23+",
  "SM-S911": "Galaxy S23",
  "SM-S928": "Galaxy S24 Ultra",
  "SM-S926": "Galaxy S24+",
  "SM-S921": "Galaxy S24",
  "SM-S938": "Galaxy S25 Ultra",
  "SM-S936": "Galaxy S25+",
  "SM-S931": "Galaxy S25",
  "SM-S908": "Galaxy S22 Ultra",
  "SM-S906": "Galaxy S22+",
  "SM-S901": "Galaxy S22",
  "SM-G998": "Galaxy S21 Ultra",
  "SM-G996": "Galaxy S21+",
  "SM-G991": "Galaxy S21",
  "SM-G990": "Galaxy S21 FE",
  "SM-A556": "Galaxy A55",
  "SM-A546": "Galaxy A54",
  "SM-A536": "Galaxy A53",
  "SM-A356": "Galaxy A35",
  "SM-A346": "Galaxy A34",
  "SM-A256": "Galaxy A25",
  "SM-A155": "Galaxy A15",
  "SM-A145": "Galaxy A14",
  "SM-A057": "Galaxy A05s",
  "SM-N986": "Galaxy Note20 Ultra",
  "SM-F946": "Galaxy Z Fold5",
  "SM-F956": "Galaxy Z Fold6",
  "SM-F731": "Galaxy Z Flip5",
  "SM-F741": "Galaxy Z Flip6",
  "SM-X710": "Galaxy Tab S9",
  "SM-X810": "Galaxy Tab S9+",
  "SM-X910": "Galaxy Tab S9 Ultra",
};

const XIAOMI_MAP: Record<string, string> = {
  "2211133C": "Xiaomi 13",
  "2210132C": "Xiaomi 13 Pro",
  "23127PN0CC": "Xiaomi 14",
  "23116PN5BC": "Xiaomi 14 Pro",
  "2201123G": "Redmi Note 11",
  "2201117TG": "Redmi Note 11 Pro",
  "23021RAA2Y": "Redmi Note 12",
  "23076RA4BC": "Redmi Note 12 Pro",
  "2312DRA50G": "Redmi Note 13",
  "23090RA98C": "Redmi Note 13 Pro",
};

function mapSamsung(code: string): string | null {
  const upper = code.toUpperCase();
  const base = upper.match(/^(SM-[A-Z]?\d{3})/)?.[1];
  if (base && SAMSUNG_MAP[base]) return SAMSUNG_MAP[base];
  for (const [k, v] of Object.entries(SAMSUNG_MAP)) {
    if (upper.startsWith(k)) return v;
  }
  if (/^SM-/i.test(code)) return code.toUpperCase();
  return null;
}

function mapXiaomi(code: string): string | null {
  return XIAOMI_MAP[code] || null;
}

function extractAndroidModelFromUa(ua: string): string | null {
  const m =
    ua.match(/Android[^;]*;\s*([^;)]+?)\s*(?:Build\/|\))/i) ||
    ua.match(/;\s*((?:SM-[A-Z0-9]+|Pixel [^;]+|Redmi [^;]+|Mi [^;]+|M\d{4}[^;]*))\s+Build\//i);
  if (!m?.[1]) return null;
  let raw = m[1].trim().replace(/^wv$/i, "").trim();
  if (!raw || /^(Mobile|Linux|X\d+)$/i.test(raw)) return null;
  return raw;
}

function resolveDesktop(input: {
  osName?: string | null;
  ua?: string | null;
}): { vendor: string | null; model: string | null } | null {
  const ua = (input.ua || "").toLowerCase();

  if (/mac os|macos/i.test(input.osName || "") || ua.includes("macintosh")) {
    if (ua.includes("mobile") || ua.includes("iphone") || ua.includes("ipad")) return null;
    return { vendor: "Apple", model: "Mac" };
  }

  if (/windows/i.test(input.osName || "") || ua.includes("windows nt")) {
    if (ua.includes("xbox")) return { vendor: "Microsoft", model: "Xbox" };
    if (/surface/i.test(input.ua || "")) return { vendor: "Microsoft", model: "Surface" };
    return { vendor: null, model: "Windows PC" };
  }

  if (/cros|chromium os/i.test(ua)) return { vendor: "Google", model: "Chromebook" };
  if (/linux/i.test(input.osName || "") && !/android/i.test(input.osName || "")) {
    return { vendor: null, model: "Linux PC" };
  }
  return null;
}

/** Chỉ nhận model iPhone khi Client Hints / nguồn đáng tin — không đoán khoảng X/11/12. */
function isVagueAppleLabel(model: string) {
  return /iphone|ipad/i.test(model) && (/\/|\–|-.*iphone|pro \/|mini|se \/|plus\/pro/i.test(model) || /^iphone$/i.test(model) || /^ipad$/i.test(model));
}

export function resolveDeviceModel(input: {
  uaModel?: string | null;
  uaVendor?: string | null;
  clientModel?: string | null;
  osName?: string | null;
  userAgent?: string | null;
  screenWidth?: number | null;
  screenHeight?: number | null;
  devicePixelRatio?: number | null;
}): { vendor: string | null; model: string | null; modelNote: string | null } {
  const ua = input.userAgent || "";
  const clientModel = (input.clientModel || "").trim();
  const uaModel = (input.uaModel || "").trim();

  // 1) Client Hints (Chrome Android / một số máy)
  if (clientModel && !/^iphone$/i.test(clientModel) && !/^ipad$/i.test(clientModel)) {
    const samsung = mapSamsung(clientModel);
    if (samsung) return { vendor: "Samsung", model: samsung, modelNote: null };
    const xiaomi = mapXiaomi(clientModel);
    if (xiaomi) return { vendor: "Xiaomi", model: xiaomi, modelNote: null };
    if (/pixel/i.test(clientModel)) return { vendor: "Google", model: clientModel, modelNote: null };
    // iPhone từ CH hiếm khi có số model; nếu có chuỗi cụ thể không mơ hồ thì dùng
    if (/iphone\s*\d/i.test(clientModel)) {
      return { vendor: "Apple", model: clientModel, modelNote: null };
    }
    return { vendor: input.uaVendor || null, model: clientModel, modelNote: null };
  }

  // 2) Android UA
  const androidRaw = extractAndroidModelFromUa(ua);
  if (androidRaw) {
    const samsung = mapSamsung(androidRaw);
    if (samsung) return { vendor: "Samsung", model: samsung, modelNote: null };
    const xiaomi = mapXiaomi(androidRaw);
    if (xiaomi) return { vendor: "Xiaomi", model: xiaomi, modelNote: null };
    if (/pixel/i.test(androidRaw)) return { vendor: "Google", model: androidRaw, modelNote: null };
    if (/^SM-/i.test(androidRaw)) {
      return { vendor: "Samsung", model: androidRaw.toUpperCase(), modelNote: null };
    }
    return {
      vendor: input.uaVendor || (/samsung/i.test(ua) ? "Samsung" : null),
      model: androidRaw,
      modelNote: null,
    };
  }

  // 3) UAParser model cụ thể (không phải generic iPhone)
  if (
    uaModel &&
    !/^iphone$/i.test(uaModel) &&
    !/^ipad$/i.test(uaModel) &&
    !/^mobile$/i.test(uaModel) &&
    !isVagueAppleLabel(uaModel)
  ) {
    const samsung = mapSamsung(uaModel);
    if (samsung) return { vendor: "Samsung", model: samsung, modelNote: null };
    return { vendor: input.uaVendor || null, model: uaModel, modelNote: null };
  }

  // 4) Desktop
  const desktop = resolveDesktop({ osName: input.osName, ua: input.userAgent });
  if (desktop) return { ...desktop, modelNote: null };

  // 5) Apple mobile — không đoán khoảng model
  const isAppleMobile =
    /ios|iphone|ipad/i.test(input.osName || "") ||
    /iphone|ipad/i.test(uaModel) ||
    /iphone|ipad/i.test(clientModel) ||
    /iphone|ipad/i.test(ua);

  if (isAppleMobile) {
    const kind = /ipad/i.test(ua) || /ipad/i.test(uaModel) ? "iPad" : "iPhone";
    return { vendor: "Apple", model: kind, modelNote: null };
  }

  if (/android/i.test(input.osName || "") || /android/i.test(ua)) {
    return { vendor: input.uaVendor || null, model: "Android", modelNote: null };
  }

  return { vendor: input.uaVendor || null, model: null, modelNote: null };
}
