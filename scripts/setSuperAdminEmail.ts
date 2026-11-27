import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Update the primary Super Admin account with email and password
  await prisma.$executeRawUnsafe(`
    UPDATE "User"
    SET email = 'digitalnomadsnpl@gmail.com',
        password = 'SuperPass!#',
        role = 'ADMIN',
        plan = 'BUSINESS',
        name = 'Super Admin (Dr. Kafle)',
        "isPhoneVerified" = true,
        "isStudentVerified" = true
    WHERE id = 'cmwzja6vf0000um78tqqfikqf';
  `);

  // 2. Also elevate Damodar Kafle's personal phone account to ADMIN
  await prisma.$executeRawUnsafe(`
    UPDATE "User"
    SET role = 'ADMIN',
        plan = 'BUSINESS',
        "isPhoneVerified" = true,
        "isStudentVerified" = true
    WHERE phone = '+9779865575108';
  `);

  const admins: any[] = await prisma.$queryRawUnsafe(`
    SELECT id, phone, email, password, role, plan, name FROM "User"
    WHERE role = 'ADMIN';
  `);

  console.log('✅ Super Admin accounts ready:', admins);
}

main().finally(() => prisma.$disconnect());
