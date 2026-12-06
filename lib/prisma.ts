import { PrismaClient } from "@prisma/client";

// One shared Prisma Client for the whole app.
// In development Next.js reloads modules on every change, which would open a new
// connection pool each time, so the client is kept on globalThis and reused.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
