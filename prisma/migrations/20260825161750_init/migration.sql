-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "displayName" TEXT NOT NULL,
    "prompt" TEXT NOT NULL DEFAULT 'Gửi tin nhắn ẩn danh cho mình đi 👀',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "Message" (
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

-- CreateTable
CREATE TABLE "Visit" (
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
    "platform" TEXT,
    "referrer" TEXT,
    "userAgent" TEXT,
    "language" TEXT,
    "timezone" TEXT,
    "senderFingerprint" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Visit_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE INDEX "Message_userId_createdAt_idx" ON "Message"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Message_senderFingerprint_idx" ON "Message"("senderFingerprint");

-- CreateIndex
CREATE INDEX "Visit_userId_createdAt_idx" ON "Visit"("userId", "createdAt");
