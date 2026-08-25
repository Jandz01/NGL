/**
 * Xuất data local thành SQL INSERT để import vào D1.
 * KHÔNG xóa local DB.
 *
 * Chạy: node scripts/backup-to-sql.mjs
 * Import remote: npx wrangler d1 execute anon-link-db --remote --file=backups/import-xxxx.sql
 */
import { PrismaClient } from "@prisma/client";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();
const outDir = join(process.cwd(), "backups");
mkdirSync(outDir, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outFile = join(outDir, `import-${stamp}.sql`);

function esc(value) {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "NULL";
  if (typeof value === "boolean") return value ? "1" : "0";
  if (value instanceof Date) return `'${value.toISOString().replace(/'/g, "''")}'`;
  return `'${String(value).replace(/'/g, "''")}'`;
}

const users = await prisma.user.findMany();
const messages = await prisma.message.findMany();
const visits = await prisma.visit.findMany();

const lines = ["BEGIN TRANSACTION;"];

for (const u of users) {
  lines.push(
    `INSERT OR REPLACE INTO "User" ("id","username","passwordHash","displayName","prompt","createdAt") VALUES (${[
      esc(u.id),
      esc(u.username),
      esc(u.passwordHash),
      esc(u.displayName),
      esc(u.prompt),
      esc(u.createdAt),
    ].join(",")});`
  );
}

for (const m of messages) {
  lines.push(
    `INSERT OR REPLACE INTO "Message" ("id","userId","content","ip","city","region","country","latitude","longitude","locationSource","osName","osVersion","browserName","browserVersion","deviceType","deviceVendor","deviceModel","networkType","isp","org","asName","platform","referrer","userAgent","language","timezone","screenWidth","screenHeight","senderFingerprint","isRead","createdAt") VALUES (${[
      esc(m.id),
      esc(m.userId),
      esc(m.content),
      esc(m.ip),
      esc(m.city),
      esc(m.region),
      esc(m.country),
      esc(m.latitude),
      esc(m.longitude),
      esc(m.locationSource),
      esc(m.osName),
      esc(m.osVersion),
      esc(m.browserName),
      esc(m.browserVersion),
      esc(m.deviceType),
      esc(m.deviceVendor),
      esc(m.deviceModel),
      esc(m.networkType),
      esc(m.isp),
      esc(m.org),
      esc(m.asName),
      esc(m.platform),
      esc(m.referrer),
      esc(m.userAgent),
      esc(m.language),
      esc(m.timezone),
      esc(m.screenWidth),
      esc(m.screenHeight),
      esc(m.senderFingerprint),
      esc(m.isRead),
      esc(m.createdAt),
    ].join(",")});`
  );
}

for (const v of visits) {
  lines.push(
    `INSERT OR REPLACE INTO "Visit" ("id","userId","ip","city","region","country","osName","browserName","deviceType","networkType","isp","org","asName","platform","referrer","userAgent","language","timezone","senderFingerprint","createdAt") VALUES (${[
      esc(v.id),
      esc(v.userId),
      esc(v.ip),
      esc(v.city),
      esc(v.region),
      esc(v.country),
      esc(v.osName),
      esc(v.browserName),
      esc(v.deviceType),
      esc(v.networkType),
      esc(v.isp),
      esc(v.org),
      esc(v.asName),
      esc(v.platform),
      esc(v.referrer),
      esc(v.userAgent),
      esc(v.language),
      esc(v.timezone),
      esc(v.senderFingerprint),
      esc(v.createdAt),
    ].join(",")});`
  );
}

lines.push("COMMIT;");
writeFileSync(outFile, lines.join("\n"), "utf8");
console.log("SQL export OK:", outFile);
console.log({ users: users.length, messages: messages.length, visits: visits.length });
await prisma.$disconnect();
