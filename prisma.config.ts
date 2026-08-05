import "dotenv/config";
import { defineConfig } from "prisma/config";

// 纯 PostgreSQL：本地与部署共用一份 schema 和迁移目录
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"] || "postgresql://cqx@localhost:5432/kitchen_manager",
  },
});
