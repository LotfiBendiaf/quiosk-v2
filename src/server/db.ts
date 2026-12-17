import 'server-only';
import { PrismaClient } from '@/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { z } from 'zod';
const globalDb = globalThis as unknown as { prisma?: PrismaClient };
export function getDb() {
  if (globalDb.prisma) return globalDb.prisma;
  const url = z.url().parse(process.env.DATABASE_URL);
  const prisma = new PrismaClient({
    adapter: new PrismaNeon({ connectionString: url }),
  });
  if (process.env.NODE_ENV !== 'production') globalDb.prisma = prisma;
  return prisma;
}
