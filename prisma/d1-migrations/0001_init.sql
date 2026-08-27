-- =============================================================================
-- AnonLink — D1 schema (tạo bảng + index + foreign keys)
-- Chạy remote:
--   npx wrangler d1 execute anon-link-db --remote --file=prisma/d1-migrations/0001_init.sql
-- Chạy local:
--   npx wrangler d1 execute anon-link-db --local --file=prisma/d1-migrations/0001_init.sql
-- =============================================================================

PRAGMA foreign_keys = ON;

-- -----------------------------------------------------------------------------
-- 1) User — chủ hộp thư / link /u/{username}
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "User" (
    "id"           TEXT NOT NULL PRIMARY KEY,
    "username"     TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName"  TEXT NOT NULL,
    "prompt"       TEXT NOT NULL DEFAULT 'Gửi tin nhắn ẩn danh cho mình đi 👀',
    "createdAt"    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Rules / constraints
    CHECK (length("username") >= 3),
    CHECK (length("username") <= 24),
    CHECK (length("passwordHash") > 0),
    CHECK (length("displayName") <= 40),
    CHECK (length("prompt") <= 120)
);

CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key"
  ON "User"("username");

-- -----------------------------------------------------------------------------
-- 2) Message — tin nhắn ẩn danh + tracking
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "Message" (
    "id"                TEXT NOT NULL PRIMARY KEY,
    "userId"            TEXT NOT NULL,
    "content"           TEXT NOT NULL,

    -- Network / geo
    "ip"                TEXT,
    "city"              TEXT,
    "region"            TEXT,
    "country"           TEXT,
    "latitude"          REAL,
    "longitude"         REAL,
    "locationSource"    TEXT,          -- gps | ip

    -- Device
    "osName"            TEXT,
    "osVersion"         TEXT,
    "browserName"       TEXT,
    "browserVersion"    TEXT,
    "deviceType"        TEXT,          -- mobile | tablet | desktop
    "deviceVendor"      TEXT,
    "deviceModel"       TEXT,

    -- Network + ISP (tách riêng)
    "networkType"       TEXT,          -- wifi | cellular | ethernet | speed:4g...
    "isp"               TEXT,          -- VNPT, Viettel, FPT...
    "org"               TEXT,
    "asName"            TEXT,

    -- Source
    "platform"          TEXT,          -- instagram | facebook | chrome | safari...
    "referrer"          TEXT,
    "userAgent"         TEXT,
    "language"          TEXT,
    "timezone"          TEXT,
    "screenWidth"       INTEGER,
    "screenHeight"      INTEGER,
    "senderFingerprint" TEXT,

    "isRead"            BOOLEAN NOT NULL DEFAULT 0,
    "createdAt"         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (length("content") > 0),
    CHECK (length("content") <= 1000),
    CHECK ("locationSource" IS NULL OR "locationSource" IN ('gps', 'ip')),
    CHECK ("latitude"  IS NULL OR ("latitude"  >= -90  AND "latitude"  <= 90)),
    CHECK ("longitude" IS NULL OR ("longitude" >= -180 AND "longitude" <= 180)),

    CONSTRAINT "Message_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User" ("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Message_userId_createdAt_idx"
  ON "Message"("userId", "createdAt");

CREATE INDEX IF NOT EXISTS "Message_senderFingerprint_idx"
  ON "Message"("senderFingerprint");

CREATE INDEX IF NOT EXISTS "Message_platform_idx"
  ON "Message"("platform");

CREATE INDEX IF NOT EXISTS "Message_isp_idx"
  ON "Message"("isp");

-- -----------------------------------------------------------------------------
-- 3) Visit — lượt mở link (kể cả chưa gửi tin)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "Visit" (
    "id"                TEXT NOT NULL PRIMARY KEY,
    "userId"            TEXT NOT NULL,
    "ip"                TEXT,
    "city"              TEXT,
    "region"            TEXT,
    "country"           TEXT,
    "osName"            TEXT,
    "browserName"       TEXT,
    "deviceType"        TEXT,
    "networkType"       TEXT,
    "isp"               TEXT,
    "org"               TEXT,
    "asName"            TEXT,
    "platform"          TEXT,
    "referrer"          TEXT,
    "userAgent"         TEXT,
    "language"          TEXT,
    "timezone"          TEXT,
    "senderFingerprint" TEXT,
    "createdAt"         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Visit_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User" ("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Visit_userId_createdAt_idx"
  ON "Visit"("userId", "createdAt");

CREATE INDEX IF NOT EXISTS "Visit_platform_idx"
  ON "Visit"("platform");

CREATE INDEX IF NOT EXISTS "Visit_fingerprint_idx"
  ON "Visit"("senderFingerprint");

-- -----------------------------------------------------------------------------
-- 4) Presence — 👀 đang xem realtime (~45s TTL ở tầng app)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "Presence" (
    "id"          TEXT NOT NULL PRIMARY KEY,
    "userId"      TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "platform"    TEXT,
    "lastSeen"    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CHECK (length("fingerprint") > 0),

    CONSTRAINT "Presence_userId_fkey"
      FOREIGN KEY ("userId") REFERENCES "User" ("id")
      ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "Presence_userId_fingerprint_key"
  ON "Presence"("userId", "fingerprint");

CREATE INDEX IF NOT EXISTS "Presence_userId_lastSeen_idx"
  ON "Presence"("userId", "lastSeen");
