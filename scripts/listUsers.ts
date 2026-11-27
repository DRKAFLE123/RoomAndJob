import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const users: any[] = await prisma.$queryRawUnsafe(`
    SELECT id, phone, email, name, role FROM "User";
  `);
  console.log('All Users in DB:', users);
}

main().finally(() => prisma.$disconnect());
