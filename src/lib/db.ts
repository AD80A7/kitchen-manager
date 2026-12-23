import { AsyncLocalStorage } from "node:async_hooks";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const requestDb = new AsyncLocalStorage<{
  connectionString: string;
  client?: PrismaClient;
}>();

const globalForPrisma = globalThis as typeof globalThis & {
  prisma?: PrismaClient;
};

let nodeClient = globalForPrisma.prisma;

function createClient(connectionString: string) {
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

export function withHyperdrive<T>(connectionString: string, run: () => T): T {
  return requestDb.run({ connectionString }, run);
}

export function getDb() {
  const request = requestDb.getStore();
  if (request) {
    // Workers sockets belong to the current request. Hyperdrive pools upstream connections.
    return (request.client ??= createClient(request.connectionString));
  }

  nodeClient ??= createClient(
    process.env.DATABASE_URL || "postgresql://cqx@localhost:5432/kitchen_manager",
  );
  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = nodeClient;
  }
  return nodeClient;
}
