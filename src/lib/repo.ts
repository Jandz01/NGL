export type UserRow = {
  id: string;
  username: string;
  passwordHash: string;
  displayName: string;
  prompt: string;
  avatarUrl: string | null;
  backgroundUrl: string | null;
  musicUrl: string | null;
  musicTitle: string | null;
  musicCoverUrl: string | null;
  musicMode: string | null; // full | clip
  musicStartSec: number | null;
  musicEndSec: number | null;
  avatarPosX: number | null;
  avatarPosY: number | null;
  avatarZoom: number | null;
  bgPosX: number | null;
  bgPosY: number | null;
  bgZoom: number | null;
  createdAt: Date;
};

export type MessageRow = {
  id: string;
  userId: string;
  content: string;
  ip: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  locationSource: string | null;
  osName: string | null;
  osVersion: string | null;
  browserName: string | null;
  browserVersion: string | null;
  deviceType: string | null;
  deviceVendor: string | null;
  deviceModel: string | null;
  networkType: string | null;
  isp: string | null;
  org: string | null;
  asName: string | null;
  platform: string | null;
  referrer: string | null;
  userAgent: string | null;
  language: string | null;
  timezone: string | null;
  screenWidth: number | null;
  screenHeight: number | null;
  senderFingerprint: string | null;
  isRead: boolean;
  createdAt: Date;
};

export type VisitRow = {
  id: string;
  userId: string;
  ip: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  locationSource: string | null;
  osName: string | null;
  osVersion: string | null;
  browserName: string | null;
  browserVersion: string | null;
  deviceType: string | null;
  deviceVendor: string | null;
  deviceModel: string | null;
  networkType: string | null;
  isp: string | null;
  org: string | null;
  asName: string | null;
  platform: string | null;
  referrer: string | null;
  userAgent: string | null;
  language: string | null;
  timezone: string | null;
  screenWidth: number | null;
  screenHeight: number | null;
  senderFingerprint: string | null;
  createdAt: Date;
};

export type PresenceRow = {
  id: string;
  userId: string;
  fingerprint: string;
  platform: string | null;
  lastSeen: Date;
};

function cuid() {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  let hex = "";
  for (const b of bytes) hex += b.toString(16).padStart(2, "0");
  return `c${Date.now().toString(36)}${hex}`;
}

function toDate(value: unknown) {
  if (value instanceof Date) return value;
  if (typeof value === "number") return new Date(value);
  if (typeof value === "string") return new Date(value);
  return new Date();
}

function mapUser(row: Record<string, unknown>): UserRow {
  return {
    id: String(row.id),
    username: String(row.username),
    passwordHash: String(row.passwordHash),
    displayName: String(row.displayName),
    prompt: String(row.prompt),
    avatarUrl: (row.avatarUrl as string) ?? null,
    backgroundUrl: (row.backgroundUrl as string) ?? null,
    musicUrl: (row.musicUrl as string) ?? null,
    musicTitle: (row.musicTitle as string) ?? null,
    musicCoverUrl: (row.musicCoverUrl as string) ?? null,
    musicMode: (row.musicMode as string) ?? "full",
    musicStartSec: row.musicStartSec == null ? 0 : Number(row.musicStartSec),
    musicEndSec: row.musicEndSec == null ? null : Number(row.musicEndSec),
    avatarPosX: row.avatarPosX == null ? 50 : Number(row.avatarPosX),
    avatarPosY: row.avatarPosY == null ? 50 : Number(row.avatarPosY),
    avatarZoom: row.avatarZoom == null ? 1 : Number(row.avatarZoom),
    bgPosX: row.bgPosX == null ? 50 : Number(row.bgPosX),
    bgPosY: row.bgPosY == null ? 50 : Number(row.bgPosY),
    bgZoom: row.bgZoom == null ? 1 : Number(row.bgZoom),
    createdAt: toDate(row.createdAt),
  };
}

function mapMessage(row: Record<string, unknown>): MessageRow {
  return {
    id: String(row.id),
    userId: String(row.userId),
    content: String(row.content),
    ip: (row.ip as string) ?? null,
    city: (row.city as string) ?? null,
    region: (row.region as string) ?? null,
    country: (row.country as string) ?? null,
    latitude: row.latitude == null ? null : Number(row.latitude),
    longitude: row.longitude == null ? null : Number(row.longitude),
    locationSource: (row.locationSource as string) ?? null,
    osName: (row.osName as string) ?? null,
    osVersion: (row.osVersion as string) ?? null,
    browserName: (row.browserName as string) ?? null,
    browserVersion: (row.browserVersion as string) ?? null,
    deviceType: (row.deviceType as string) ?? null,
    deviceVendor: (row.deviceVendor as string) ?? null,
    deviceModel: (row.deviceModel as string) ?? null,
    networkType: (row.networkType as string) ?? null,
    isp: (row.isp as string) ?? null,
    org: (row.org as string) ?? null,
    asName: (row.asName as string) ?? null,
    platform: (row.platform as string) ?? null,
    referrer: (row.referrer as string) ?? null,
    userAgent: (row.userAgent as string) ?? null,
    language: (row.language as string) ?? null,
    timezone: (row.timezone as string) ?? null,
    screenWidth: row.screenWidth == null ? null : Number(row.screenWidth),
    screenHeight: row.screenHeight == null ? null : Number(row.screenHeight),
    senderFingerprint: (row.senderFingerprint as string) ?? null,
    isRead: Boolean(row.isRead),
    createdAt: toDate(row.createdAt),
  };
}

function mapVisit(row: Record<string, unknown>): VisitRow {
  return {
    id: String(row.id),
    userId: String(row.userId),
    ip: (row.ip as string) ?? null,
    city: (row.city as string) ?? null,
    region: (row.region as string) ?? null,
    country: (row.country as string) ?? null,
    latitude: row.latitude == null ? null : Number(row.latitude),
    longitude: row.longitude == null ? null : Number(row.longitude),
    locationSource: (row.locationSource as string) ?? null,
    osName: (row.osName as string) ?? null,
    osVersion: (row.osVersion as string) ?? null,
    browserName: (row.browserName as string) ?? null,
    browserVersion: (row.browserVersion as string) ?? null,
    deviceType: (row.deviceType as string) ?? null,
    deviceVendor: (row.deviceVendor as string) ?? null,
    deviceModel: (row.deviceModel as string) ?? null,
    networkType: (row.networkType as string) ?? null,
    isp: (row.isp as string) ?? null,
    org: (row.org as string) ?? null,
    asName: (row.asName as string) ?? null,
    platform: (row.platform as string) ?? null,
    referrer: (row.referrer as string) ?? null,
    userAgent: (row.userAgent as string) ?? null,
    language: (row.language as string) ?? null,
    timezone: (row.timezone as string) ?? null,
    screenWidth: row.screenWidth == null ? null : Number(row.screenWidth),
    screenHeight: row.screenHeight == null ? null : Number(row.screenHeight),
    senderFingerprint: (row.senderFingerprint as string) ?? null,
    createdAt: toDate(row.createdAt),
  };
}

function mapPresence(row: Record<string, unknown>): PresenceRow {
  return {
    id: String(row.id),
    userId: String(row.userId),
    fingerprint: String(row.fingerprint),
    platform: (row.platform as string) ?? null,
    lastSeen: toDate(row.lastSeen),
  };
}

type Stmt = {
  bind: (...args: unknown[]) => Stmt;
  first: <T = Record<string, unknown>>() => Promise<T | null>;
  all: <T = Record<string, unknown>>() => Promise<{ results: T[] }>;
  run: () => Promise<unknown>;
};

type DbLike = {
  prepare: (sql: string) => Stmt;
};

export type AppDb = ReturnType<typeof createRepo>;

export function createRepo(db: DbLike) {
  return {
    user: {
      async findUnique(args: {
        where: { id?: string; username?: string };
        select?: Record<string, boolean>;
      }): Promise<UserRow | null> {
        const where = args.where.id
          ? { sql: `SELECT * FROM "User" WHERE id = ? LIMIT 1`, val: args.where.id }
          : {
              sql: `SELECT * FROM "User" WHERE username = ? LIMIT 1`,
              val: args.where.username!,
            };
        const row = await db.prepare(where.sql).bind(where.val).first<Record<string, unknown>>();
        if (!row) return null;
        return mapUser(row);
      },

      async create(args: {
        data: {
          username: string;
          displayName: string;
          passwordHash: string;
        };
      }) {
        const id = cuid();
        const createdAt = new Date().toISOString();
        const prompt = "Gửi tin nhắn ẩn danh cho mình đi 👀";
        await db
          .prepare(
            `INSERT INTO "User" (id, username, passwordHash, displayName, prompt, musicMode, musicStartSec, createdAt)
             VALUES (?, ?, ?, ?, ?, 'full', 0, ?)`
          )
          .bind(
            id,
            args.data.username,
            args.data.passwordHash,
            args.data.displayName,
            prompt,
            createdAt
          )
          .run();
        return {
          id,
          username: args.data.username,
          displayName: args.data.displayName,
          passwordHash: args.data.passwordHash,
          prompt,
          avatarUrl: null,
          backgroundUrl: null,
          musicUrl: null,
          musicTitle: null,
          musicCoverUrl: null,
          musicMode: "full",
          musicStartSec: 0,
          musicEndSec: null,
          avatarPosX: 50,
          avatarPosY: 50,
          avatarZoom: 1,
          bgPosX: 50,
          bgPosY: 50,
          bgZoom: 1,
          createdAt: new Date(createdAt),
        } satisfies UserRow;
      },

      async update(args: {
        where: { id: string };
        data: Partial<{
          displayName: string;
          prompt: string;
          avatarUrl: string | null;
          backgroundUrl: string | null;
          musicUrl: string | null;
          musicTitle: string | null;
          musicCoverUrl: string | null;
          musicMode: string | null;
          musicStartSec: number | null;
          musicEndSec: number | null;
          avatarPosX: number | null;
          avatarPosY: number | null;
          avatarZoom: number | null;
          bgPosX: number | null;
          bgPosY: number | null;
          bgZoom: number | null;
        }>;
      }) {
        const current = await this.findUnique({ where: { id: args.where.id } });
        if (!current) throw new Error("User not found");
        const pick = <T,>(v: T | undefined, fallback: T) =>
          v !== undefined ? v : fallback;
        const next = {
          displayName: pick(args.data.displayName, current.displayName),
          prompt: pick(args.data.prompt, current.prompt),
          avatarUrl: pick(args.data.avatarUrl, current.avatarUrl),
          backgroundUrl: pick(args.data.backgroundUrl, current.backgroundUrl),
          musicUrl: pick(args.data.musicUrl, current.musicUrl),
          musicTitle: pick(args.data.musicTitle, current.musicTitle),
          musicCoverUrl: pick(args.data.musicCoverUrl, current.musicCoverUrl),
          musicMode: pick(args.data.musicMode, current.musicMode),
          musicStartSec: pick(args.data.musicStartSec, current.musicStartSec),
          musicEndSec: pick(args.data.musicEndSec, current.musicEndSec),
          avatarPosX: pick(args.data.avatarPosX, current.avatarPosX),
          avatarPosY: pick(args.data.avatarPosY, current.avatarPosY),
          avatarZoom: pick(args.data.avatarZoom, current.avatarZoom),
          bgPosX: pick(args.data.bgPosX, current.bgPosX),
          bgPosY: pick(args.data.bgPosY, current.bgPosY),
          bgZoom: pick(args.data.bgZoom, current.bgZoom),
        };
        await db
          .prepare(
            `UPDATE "User" SET
              displayName = ?, prompt = ?, avatarUrl = ?, backgroundUrl = ?,
              musicUrl = ?, musicTitle = ?, musicCoverUrl = ?, musicMode = ?, musicStartSec = ?, musicEndSec = ?,
              avatarPosX = ?, avatarPosY = ?, avatarZoom = ?,
              bgPosX = ?, bgPosY = ?, bgZoom = ?
             WHERE id = ?`
          )
          .bind(
            next.displayName,
            next.prompt,
            next.avatarUrl,
            next.backgroundUrl,
            next.musicUrl,
            next.musicTitle,
            next.musicCoverUrl,
            next.musicMode,
            next.musicStartSec,
            next.musicEndSec,
            next.avatarPosX,
            next.avatarPosY,
            next.avatarZoom,
            next.bgPosX,
            next.bgPosY,
            next.bgZoom,
            args.where.id
          )
          .run();
        const updated = await this.findUnique({ where: { id: args.where.id } });
        if (!updated) throw new Error("User not found");
        return updated;
      },
    },

    message: {
      async create(args: { data: Omit<MessageRow, "id" | "createdAt" | "isRead"> & { isRead?: boolean } }) {
        const id = cuid();
        const createdAt = new Date().toISOString();
        const d = args.data;
        await db
          .prepare(
            `INSERT INTO "Message" (
              id, userId, content, ip, city, region, country, latitude, longitude, locationSource,
              osName, osVersion, browserName, browserVersion, deviceType, deviceVendor, deviceModel,
              networkType, isp, org, asName, platform, referrer, userAgent, language, timezone,
              screenWidth, screenHeight, senderFingerprint, isRead, createdAt
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
          )
          .bind(
            id,
            d.userId,
            d.content,
            d.ip,
            d.city,
            d.region,
            d.country,
            d.latitude,
            d.longitude,
            d.locationSource,
            d.osName,
            d.osVersion,
            d.browserName,
            d.browserVersion,
            d.deviceType,
            d.deviceVendor,
            d.deviceModel,
            d.networkType,
            d.isp,
            d.org,
            d.asName,
            d.platform,
            d.referrer,
            d.userAgent,
            d.language,
            d.timezone,
            d.screenWidth,
            d.screenHeight,
            d.senderFingerprint,
            d.isRead ? 1 : 0,
            createdAt
          )
          .run();
        return { ...d, id, isRead: Boolean(d.isRead), createdAt: new Date(createdAt) };
      },

      async findMany(args: {
        where: { userId: string; createdAt?: { gt?: Date }; isRead?: boolean };
        orderBy?: { createdAt: "asc" | "desc" };
        take?: number;
      }) {
        const clauses = [`userId = ?`];
        const vals: unknown[] = [args.where.userId];
        if (args.where.createdAt?.gt) {
          clauses.push(`createdAt > ?`);
          vals.push(args.where.createdAt.gt.toISOString());
        }
        if (typeof args.where.isRead === "boolean") {
          clauses.push(`isRead = ?`);
          vals.push(args.where.isRead ? 1 : 0);
        }
        const order = args.orderBy?.createdAt === "asc" ? "ASC" : "DESC";
        const limit = args.take ? `LIMIT ${Number(args.take)}` : "";
        const sql = `SELECT * FROM "Message" WHERE ${clauses.join(" AND ")} ORDER BY createdAt ${order} ${limit}`;
        const res = await db.prepare(sql).bind(...vals).all<Record<string, unknown>>();
        return (res.results || []).map(mapMessage);
      },

      async findFirst(args: { where: { id: string; userId: string } }) {
        const row = await db
          .prepare(`SELECT * FROM "Message" WHERE id = ? AND userId = ? LIMIT 1`)
          .bind(args.where.id, args.where.userId)
          .first<Record<string, unknown>>();
        return row ? mapMessage(row) : null;
      },

      async update(args: { where: { id: string }; data: { isRead: boolean } }) {
        await db
          .prepare(`UPDATE "Message" SET isRead = ? WHERE id = ?`)
          .bind(args.data.isRead ? 1 : 0, args.where.id)
          .run();
        const row = await db
          .prepare(`SELECT * FROM "Message" WHERE id = ? LIMIT 1`)
          .bind(args.where.id)
          .first<Record<string, unknown>>();
        return row ? mapMessage(row) : null;
      },

      async count(args: { where: { userId: string; isRead?: boolean } }) {
        const clauses = [`userId = ?`];
        const vals: unknown[] = [args.where.userId];
        if (typeof args.where.isRead === "boolean") {
          clauses.push(`isRead = ?`);
          vals.push(args.where.isRead ? 1 : 0);
        }
        const row = await db
          .prepare(`SELECT COUNT(*) as c FROM "Message" WHERE ${clauses.join(" AND ")}`)
          .bind(...vals)
          .first<{ c: number }>();
        return Number(row?.c || 0);
      },
    },

    visit: {
      async create(args: { data: Omit<VisitRow, "id" | "createdAt"> }) {
        const id = cuid();
        const createdAt = new Date().toISOString();
        const d = args.data;
        await db
          .prepare(
            `INSERT INTO "Visit" (
              id, userId, ip, city, region, country, latitude, longitude, locationSource,
              osName, osVersion, browserName, browserVersion, deviceType, deviceVendor, deviceModel,
              networkType, isp, org, asName, platform, referrer, userAgent, language, timezone,
              screenWidth, screenHeight, senderFingerprint, createdAt
            ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`
          )
          .bind(
            id,
            d.userId,
            d.ip,
            d.city,
            d.region,
            d.country,
            d.latitude,
            d.longitude,
            d.locationSource,
            d.osName,
            d.osVersion,
            d.browserName,
            d.browserVersion,
            d.deviceType,
            d.deviceVendor,
            d.deviceModel,
            d.networkType,
            d.isp,
            d.org,
            d.asName,
            d.platform,
            d.referrer,
            d.userAgent,
            d.language,
            d.timezone,
            d.screenWidth,
            d.screenHeight,
            d.senderFingerprint,
            createdAt
          )
          .run();
        return { ...d, id, createdAt: new Date(createdAt) };
      },

      async findMany(args: {
        where: { userId: string; createdAt?: { gt?: Date } };
        orderBy?: { createdAt: "asc" | "desc" };
        take?: number;
      }) {
        const clauses = [`userId = ?`];
        const vals: unknown[] = [args.where.userId];
        if (args.where.createdAt?.gt) {
          clauses.push(`createdAt > ?`);
          vals.push(args.where.createdAt.gt.toISOString());
        }
        const order = args.orderBy?.createdAt === "asc" ? "ASC" : "DESC";
        const limit = args.take ? `LIMIT ${Number(args.take)}` : "";
        const res = await db
          .prepare(
            `SELECT * FROM "Visit" WHERE ${clauses.join(" AND ")} ORDER BY createdAt ${order} ${limit}`
          )
          .bind(...vals)
          .all<Record<string, unknown>>();
        return (res.results || []).map(mapVisit);
      },
    },

    presence: {
      async upsert(args: {
        where: { userId_fingerprint: { userId: string; fingerprint: string } };
        create: {
          userId: string;
          fingerprint: string;
          platform: string | null;
          lastSeen: Date;
        };
        update: { platform: string | null; lastSeen: Date };
      }) {
        const { userId, fingerprint } = args.where.userId_fingerprint;
        const existing = await db
          .prepare(
            `SELECT * FROM "Presence" WHERE userId = ? AND fingerprint = ? LIMIT 1`
          )
          .bind(userId, fingerprint)
          .first<Record<string, unknown>>();

        if (existing) {
          await db
            .prepare(
              `UPDATE "Presence" SET platform = ?, lastSeen = ? WHERE userId = ? AND fingerprint = ?`
            )
            .bind(
              args.update.platform,
              args.update.lastSeen.toISOString(),
              userId,
              fingerprint
            )
            .run();
        } else {
          await db
            .prepare(
              `INSERT INTO "Presence" (id, userId, fingerprint, platform, lastSeen)
               VALUES (?, ?, ?, ?, ?)`
            )
            .bind(
              cuid(),
              args.create.userId,
              args.create.fingerprint,
              args.create.platform,
              args.create.lastSeen.toISOString()
            )
            .run();
        }
      },

      async deleteMany(args: { where: { userId: string; lastSeen: { lt: Date } } }) {
        await db
          .prepare(`DELETE FROM "Presence" WHERE userId = ? AND lastSeen < ?`)
          .bind(args.where.userId, args.where.lastSeen.lt.toISOString())
          .run();
      },

      async findMany(args: {
        where: { userId: string; lastSeen: { gte: Date } };
        orderBy?: { lastSeen: "asc" | "desc" };
        take?: number;
      }) {
        const order = args.orderBy?.lastSeen === "asc" ? "ASC" : "DESC";
        const limit = args.take ? `LIMIT ${Number(args.take)}` : "";
        const res = await db
          .prepare(
            `SELECT * FROM "Presence" WHERE userId = ? AND lastSeen >= ? ORDER BY lastSeen ${order} ${limit}`
          )
          .bind(args.where.userId, args.where.lastSeen.gte.toISOString())
          .all<Record<string, unknown>>();
        return (res.results || []).map(mapPresence);
      },
    },
  };
}
