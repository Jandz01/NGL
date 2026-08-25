-- Full schema for Cloudflare D1 (idempotent-ish bootstrap)
-- Apply with: npx wrangler d1 execute anon-link-db --remote --file=prisma/d1-migrations/0001_init.sql

CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "prompt" TEXT NOT NULL DEFAULT 'Gửi tin nhắn ẩn danh cho mình đi 👀',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key" ON "User"("username");

CREATE TABLE IF NOT EXISTS "Message" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "ip" TEXT,
    "city" TEXT,
    "region" TEXT,
    "country" TEXT,
    "latitude" REAL,
    "longitude" REAL,
    "locationSource" TEXT,
    "osName" TEXT,
    "osVersion" TEXT,
    "browserName" TEXT,
    "browserVersion" TEXT,
    "deviceType" TEXT,
    "deviceVendor" TEXT,
    "deviceModel" TEXT,
    "networkType" TEXT,
    "isp" TEXT,
    "org" TEXT,
    "asName" TEXT,
    "platform" TEXT,
    "referrer" TEXT,
    "userAgent" TEXT,
    "language" TEXT,
    "timezone" TEXT,
    "screenWidth" INTEGER,
    "screenHeight" INTEGER,
    "senderFingerprint" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Message_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Message_userId_createdAt_idx" ON "Message"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "Message_senderFingerprint_idx" ON "Message"("senderFingerprint");

CREATE TABLE IF NOT EXISTS "Visit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "ip" TEXT,
    "city" TEXT,
    "region" TEXT,
    "country" TEXT,
    "osName" TEXT,
    "browserName" TEXT,
    "deviceType" TEXT,
    "networkType" TEXT,
    "isp" TEXT,
    "org" TEXT,
    "asName" TEXT,
    "platform" TEXT,
    "referrer" TEXT,
    "userAgent" TEXT,
    "language" TEXT,
    "timezone" TEXT,
    "senderFingerprint" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Visit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS "Visit_userId_createdAt_idx" ON "Visit"("userId", "createdAt");

CREATE TABLE IF NOT EXISTS "Presence" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "fingerprint" TEXT NOT NULL,
    "platform" TEXT,
    "lastSeen" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Presence_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS "Presence_userId_fingerprint_key" ON "Presence"("userId", "fingerprint");
CREATE INDEX IF NOT EXISTS "Presence_userId_lastSeen_idx" ON "Presence"("userId", "lastSeen");
