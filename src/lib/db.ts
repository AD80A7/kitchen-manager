import { PrismaClient } from '@/generated/prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

// PostgreSQL 统一接入（本地与部署共用，仅连接串不同）
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const url = process.env["DATABASE_URL"] || "postgresql://cqx@localhost:5432/kitchen_manager"

export const db = globalForPrisma.prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: url } as any) } as any)

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = db
}
