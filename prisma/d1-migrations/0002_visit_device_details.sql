-- Bổ sung chi tiết thiết bị / OS / tọa độ cho bảng Visit (tracking khi mở link)
ALTER TABLE "Visit" ADD COLUMN "osVersion" TEXT;
ALTER TABLE "Visit" ADD COLUMN "browserVersion" TEXT;
ALTER TABLE "Visit" ADD COLUMN "deviceVendor" TEXT;
ALTER TABLE "Visit" ADD COLUMN "deviceModel" TEXT;
ALTER TABLE "Visit" ADD COLUMN "latitude" REAL;
ALTER TABLE "Visit" ADD COLUMN "longitude" REAL;
ALTER TABLE "Visit" ADD COLUMN "locationSource" TEXT;
ALTER TABLE "Visit" ADD COLUMN "screenWidth" INTEGER;
ALTER TABLE "Visit" ADD COLUMN "screenHeight" INTEGER;
