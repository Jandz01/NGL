import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(__dirname),
  },
  // Cần cho OpenNext + Prisma trên Cloudflare Workers
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;

// Cho phép dùng Cloudflare bindings khi `next dev` (giống Evisa)
import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
