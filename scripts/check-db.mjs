import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
const visits = await p.visit.findMany({ orderBy: { createdAt: "desc" }, take: 10 });
const messages = await p.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 });
console.log(
  "VISITS",
  visits.map((v) => ({
    platform: v.platform,
    referrer: v.referrer,
    browser: v.browserName,
    os: v.osName,
    ua: (v.userAgent || "").slice(0, 80),
  }))
);
console.log(
  "MSGS",
  messages.map((m) => ({
    platform: m.platform,
    referrer: m.referrer,
    browser: m.browserName,
    network: m.networkType,
  }))
);
await p.$disconnect();
