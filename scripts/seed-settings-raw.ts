// scripts/seed-settings-raw.ts
// Seeds SiteSettings and PlanConfig using raw SQL (no Prisma generate needed)
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding via raw SQL...');

  // SiteSettings singleton
  try {
    await prisma.$executeRawUnsafe(`
      INSERT INTO "SiteSettings" (id, "siteName", tagline, "logoUrl", "primaryColor", "accentColor", "headerLinks", "footerText", "contactEmail", "supportPhone", "updatedAt")
      VALUES ('singleton', 'RoomAndJob', 'Post and Earn', NULL, '#073B70', '#FF8500', '[]', '© 2026 RoomAndJob Nepal. All rights reserved.', 'digitalnomadsnpl@gmail.com', '+977-980-0000000', NOW())
      ON CONFLICT (id) DO NOTHING;
    `);
    console.log('✅ SiteSettings seeded');
  } catch (e: any) {
    console.warn('SiteSettings seed failed:', e.message);
  }

  // Plan Configs
  const plans = [
    { id: 'FREE', displayName: 'Free', postLimit: 2, commissionCapPct: 0, priceNPR: 0 },
    { id: 'PRO', displayName: 'Pro', postLimit: 10, commissionCapPct: 5, priceNPR: 999 },
    { id: 'BUSINESS', displayName: 'Business', postLimit: 50, commissionCapPct: 3, priceNPR: 2999 },
  ];

  for (const p of plans) {
    try {
      await prisma.$executeRawUnsafe(`
        INSERT INTO "PlanConfig" (id, "displayName", "postLimit", "commissionCapPct", "priceNPR", features, "isActive", "updatedAt")
        VALUES ('${p.id}', '${p.displayName}', ${p.postLimit}, ${p.commissionCapPct}, ${p.priceNPR}, '[]', true, NOW())
        ON CONFLICT (id) DO NOTHING;
      `);
      console.log(`✅ PlanConfig [${p.id}] seeded`);
    } catch (e: any) {
      console.warn(`PlanConfig [${p.id}] failed:`, e.message);
    }
  }

  console.log('Done!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
