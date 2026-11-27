import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminPhones = ['+9779800000000', '9800000000'];

  for (const phone of adminPhones) {
    const admin = await prisma.user.upsert({
      where: { phone },
      update: {
        name: 'Super Admin (Dr. Kafle)',
        role: 'ADMIN',
        plan: 'BUSINESS',
        isPhoneVerified: true,
        isStudentVerified: true,
        rating: 5.0,
        dealsCompleted: 100,
      },
      create: {
        phone,
        name: 'Super Admin (Dr. Kafle)',
        role: 'ADMIN',
        plan: 'BUSINESS',
        isPhoneVerified: true,
        isStudentVerified: true,
        rating: 5.0,
        dealsCompleted: 100,
      },
    });

    console.log(`✅ Super Admin configured for ${phone}:`, {
      id: admin.id,
      name: admin.name,
      role: admin.role,
      plan: admin.plan,
    });
  }
}

main()
  .catch((e) => {
    console.error('Super Admin setup error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
