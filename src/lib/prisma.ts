import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const NEON_DB_URL =
  process.env.DATABASE_URL ||
  'postgresql://neondb_owner:npg_n2v7oPIBiuhq@ep-calm-thunder-bcfcbla7-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require';

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: NEON_DB_URL,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

