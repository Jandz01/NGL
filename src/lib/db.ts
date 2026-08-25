import { PrismaClient } from "@prisma/client";
import { PrismaD1 } from "@prisma/adapter-d1";

const globalForPrisma = globalThis as unknown as {
  prismaLocal?: PrismaClient;
};

function createLocalClient() {
  return new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

/** Local Next.js — SQLite file `prisma/dev.db` (giữ nguyên data) */
export function getLocalDb() {
  if (!globalForPrisma.prismaLocal) {
    globalForPrisma.prismaLocal = createLocalClient();
  }
  return globalForPrisma.prismaLocal;
}

function shouldUseLocalFile() {
  // `npm run dev` luôn ưu tiên file SQLite để không mất / không lệch data.
  // Muốn ép D1 local khi nextdev: set USE_D1_LOCAL=1 (sau npm run d1:schema:local)
  if (process.env.USE_D1_LOCAL === "1") return false;
  if (process.env.NODE_ENV === "development") return true;
  return false;
}

/**
 * Dual mode:
 * - `npm run dev` → SQLite file (an toàn, giữ data hiện tại)
 * - Cloudflare preview/deploy → Prisma + D1 binding `DB`
 */
export async function getDb() {
  if (shouldUseLocalFile()) {
    return getLocalDb();
  }

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    const d1 = (env as { DB?: unknown } | undefined)?.DB;
    if (d1) {
      const adapter = new PrismaD1(d1 as ConstructorParameters<typeof PrismaD1>[0]);
      return new PrismaClient({ adapter });
    }
  } catch {
    // Không có Cloudflare context
  }

  return getLocalDb();
}

/** Proxy local-only — chỉ dùng khi chắc đang local; API nên gọi getDb() */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getLocalDb();
    const value = Reflect.get(client, prop, receiver);
    if (typeof value === "function") {
      return value.bind(client);
    }
    return value;
  },
});
