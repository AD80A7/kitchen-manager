import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma / pg 作为外部包，避免 Turbopack 打成带 hash 的 internal module
  //（EdgeOne 的 OpenNext 打包器需要从 node_modules 直接加载 runtime）
  serverExternalPackages: ["@prisma/client", "pg"],
};

export default nextConfig;
