/**
 * Export toàn bộ data local (prisma/dev.db) ra JSON — KHÔNG xóa gì.
 * Chạy: node scripts/export-local-data.mjs
 */
import { PrismaClient } from "@prisma/client";
import { mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const prisma = new PrismaClient();
const outDir = join(process.cwd(), "backups");
mkdirSync(outDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outFile = join(outDir, `anon-link-backup-${stamp}.json`);

const [users, messages, visits, presences] = await Promise.all([
  prisma.user.findMany(),
  prisma.message.findMany(),
  prisma.visit.findMany(),
  prisma.presence.findMany().catch(() => []),
]);

const payload = {
  exportedAt: new Date().toISOString(),
  counts: {
    users: users.length,
    messages: messages.length,
    visits: visits.length,
    presences: Array.isArray(presences) ? presences.length : 0,
  },
  users,
  messages,
  visits,
  presences: Array.isArray(presences) ? presences : [],
};

writeFileSync(outFile, JSON.stringify(payload, null, 2), "utf8");
console.log("Backup OK:", outFile);
console.log(payload.counts);
await prisma.$disconnect();
