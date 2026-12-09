import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient; pgPool?: Pool };

export const db =
  globalForPrisma.prisma && "session" in globalForPrisma.prisma
    ? globalForPrisma.prisma
    : new PrismaClient({
        adapter: new PrismaPg(
          (globalForPrisma.pgPool ??= new Pool({ connectionString })),
        ),
      });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

export async function getAllServices() {
  const services = await db.service.findMany({
    select: {
      id: true,
      name: true,
      imageUrl: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { assignments: { where: { enabled: true } } } },
    },
    orderBy: { createdAt: "desc" },
  });
  return services.map(({ _count, ...service }) => ({
    ...service,
    enabledUserCount: _count.assignments,
  }));
}
