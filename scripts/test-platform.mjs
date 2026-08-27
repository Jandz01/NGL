/**
 * Smoke-test platform detection against local/dev server.
 * Usage: node scripts/test-platform.mjs [username]
 */
const username = process.argv[2] || "demo";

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
    body: JSON.stringify({ username, hints }),
  });
  const data = await res.json();
  console.log(label, res.status, data);
}

const base = `http://localhost:3000/u/${username}`;

await send("chrome-direct", chromeUa, {
  referrer: null,
  landingUrl: base,
  clientUserAgent: chromeUa,
  networkType: "wifi",
  language: "vi-VN",
  timezone: "Asia/Ho_Chi_Minh",
  deviceId: "test-chrome",
});

await send("safari-direct", safariUa, {
  referrer: null,
  landingUrl: base,
  clientUserAgent: safariUa,
  networkType: "speed:4g",
  language: "vi-VN",
  timezone: "Asia/Ho_Chi_Minh",
  deviceId: "test-safari",
});

await send("edge-direct", edgeUa, {
  referrer: null,
  landingUrl: base,
  clientUserAgent: edgeUa,
  networkType: "wifi",
  deviceId: "test-edge",
});

await send("ig-ua", igUa, {
  referrer: null,
  landingUrl: base,
  clientUserAgent: igUa,
  deviceId: "test-ig",
});

await send("ig-query", chromeUa, {
  referrer: null,
  landingUrl: `${base}?from=instagram`,
  sourceHint: "instagram",
  clientUserAgent: chromeUa,
  deviceId: "test-ig-query",
});

console.log("Done. Check dashboard visits for username:", username);
