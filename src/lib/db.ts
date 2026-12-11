import { PrismaClient } from "@prisma/client";
import { AppError } from "./errors";
import { apiCopy } from "./studio-copy";
import { isPrismaConnectable } from "./db-ready";
import { applyDatabaseUrls } from "./pg-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export { isPrismaConnectable };

applyDatabaseUrls();

function datasourceUrl() {
  applyDatabaseUrls();
  const url = process.env.DATABASE_URL || "";
  if (!url) return undefined;
  // Pooler: allow a few parallel queries (overview/me). Avoid connection_limit=1 — it serializes everything.
  if (url.includes("connection_limit=")) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}connection_limit=5&pool_timeout=20`;
}

function getClient() {
  if (!isPrismaConnectable()) {
    throw new AppError(503, apiCopy.dbDown, "DB_UNAVAILABLE");
  }
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
      datasourceUrl: datasourceUrl(),
    });
  }
  return globalForPrisma.prisma;
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
