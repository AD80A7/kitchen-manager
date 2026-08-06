import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma / pg 作为外部包，避免重复打包
  serverExternalPackages: ["@prisma/client", "pg"],
};

export default nextConfig;
