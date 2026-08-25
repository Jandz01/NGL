import type { PrismaClient } from "@prisma/client";

const TTL_MS = 45_000;

export async function touchPresence(
  db: PrismaClient,
  userId: string,
  fingerprint: string,
  platform?: string | null
) {
  const key = fingerprint || "anonymous";
  const lastSeen = new Date();

  await db.presence.upsert({
    where: {
      userId_fingerprint: {
        userId,
        fingerprint: key,
      },
    },
    create: {
      userId,
      fingerprint: key,
      platform: platform || null,
      lastSeen,
    },
    update: {
      platform: platform || null,
      lastSeen,
    },
  });
}

export async function getEyes(db: PrismaClient, userId: string) {
  const cutoff = new Date(Date.now() - TTL_MS);

  // Dọn bản ghi hết hạn (best-effort)
  await db.presence.deleteMany({
    where: {
      userId,
      lastSeen: { lt: cutoff },
    },
  });

  const viewers = await db.presence.findMany({
    where: {
      userId,
      lastSeen: { gte: cutoff },
    },
    orderBy: { lastSeen: "desc" },
    take: 100,
  });

  return {
    eyes: viewers.length,
    viewers: viewers.map((v) => ({
      fingerprint: v.fingerprint,
      platform: v.platform,
      lastSeen: v.lastSeen.getTime(),
    })),
  };
}
