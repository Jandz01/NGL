import { PrismaClient } from "@prisma/client";

const p = new PrismaClient();
const visits = await p.visit.findMany({ orderBy: { createdAt: "desc" }, take: 5 });
console.log(
  visits.map((v) => ({
    platform: v.platform,
    networkType: v.networkType,
    isp: v.isp,
    org: v.org,
    asName: v.asName,
    city: v.city,
    ip: v.ip,
  }))
);
await p.$disconnect();
