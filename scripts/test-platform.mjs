import { createRequire } from "module";

// Dynamic import of compiled TS isn't available; duplicate minimal checks via API.
const chromeUa =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36";
const safariUa =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const edgeUa =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36 Edg/128.0.0.0";
const igUa =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.0.0";

async function send(label, ua, hints) {
  const res = await fetch("http://localhost:3000/api/visits", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "User-Agent": ua,
    },
    body: JSON.stringify({ username: "sondev", hints }),
  });
  const data = await res.json();
  console.log(label, res.status, data);
}

await send("chrome-direct", chromeUa, {
  referrer: null,
  landingUrl: "http://localhost:3000/u/sondev",
  clientUserAgent: chromeUa,
  networkType: "wifi",
  language: "vi-VN",
  timezone: "Asia/Ho_Chi_Minh",
  deviceId: "test-chrome",
});

await send("safari-direct", safariUa, {
  referrer: null,
  landingUrl: "http://localhost:3000/u/sondev",
  clientUserAgent: safariUa,
  networkType: "4g",
  language: "vi-VN",
  timezone: "Asia/Ho_Chi_Minh",
  deviceId: "test-safari",
});

await send("edge-direct", edgeUa, {
  referrer: null,
  landingUrl: "http://localhost:3000/u/sondev",
  clientUserAgent: edgeUa,
  networkType: "wifi",
  deviceId: "test-edge",
});

await send("ig-ua", igUa, {
  referrer: null,
  landingUrl: "http://localhost:3000/u/sondev",
  clientUserAgent: igUa,
  deviceId: "test-ig",
});

await send("ig-query", chromeUa, {
  referrer: null,
  landingUrl: "http://localhost:3000/u/sondev?from=instagram",
  sourceHint: "instagram",
  clientUserAgent: chromeUa,
  deviceId: "test-ig-query",
});

console.log("--- recent visits ---");
const { PrismaClient } = createRequire(import.meta.url)("@prisma/client");
const p = new PrismaClient();
const visits = await p.visit.findMany({ orderBy: { createdAt: "desc" }, take: 6 });
console.log(
  visits.map((v) => ({
    platform: v.platform,
    browser: v.browserName,
    referrer: v.referrer,
  }))
);
await p.$disconnect();
