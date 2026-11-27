import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const existing: any[] = await prisma.$queryRawUnsafe(`
    SELECT id, phone, email, name, role, plan FROM "User"
    WHERE email = 'digitalnomadsnpl@gmail.com';
  `);
  console.log('Existing user with digitalnomadsnpl@gmail.com:', existing);

  // Update this user to ADMIN with password SuperPass!#
  await prisma.$executeRawUnsafe(`
    UPDATE "User"
    SET password = 'SuperPass!#',
        role = 'ADMIN',
        plan = 'BUSINESS',
        name = 'Super Admin (Dr. Kafle)',
        "isPhoneVerified" = true,
        "isStudentVerified" = true
    WHERE email = 'digitalnomadsnpl@gmail.com';
  `);

  const updated: any[] = await prisma.$queryRawUnsafe(`
    SELECT id, phone, email, password, role, plan, name FROM "User"
    WHERE email = 'digitalnomadsnpl@gmail.com';
  `);
  console.log('✅ Updated Super Admin user:', updated);
}

main()
  .catch((e) => {
    console.error('Super Admin setup error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
