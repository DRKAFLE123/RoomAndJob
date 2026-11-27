// scripts/seed-settings.ts
// Seeds initial SiteSettings and PlanConfig into the database
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding site settings and plan configs...');

  // Site Settings (singleton)
  try {
    await (prisma as any).siteSettings.upsert({
      where: { id: 'singleton' },
      update: {},
      create: {
        id: 'singleton',
        siteName: 'RoomAndJob',
        tagline: 'Post and Earn',
        logoUrl: null,
        primaryColor: '#073B70',
        accentColor: '#FF8500',
        footerText: '© 2026 RoomAndJob Nepal. All rights reserved.',
        contactEmail: 'digitalnomadsnpl@gmail.com',
        supportPhone: '+977-980-0000000',
        headerLinks: [],
      },
    });
    console.log('✅ SiteSettings seeded');
  } catch (e: any) {
    console.warn('SiteSettings seed skipped:', e.message);
  }

  // Plan Configs
  const plans = [
    {
      id: 'FREE',
      displayName: 'Free',
      postLimit: 2,
      commissionCapPct: 0,
      priceNPR: 0,
      features: ['2 active posts', 'Basic listing', 'Standard visibility', 'Community support'],
    },
    {
      id: 'PRO',
      displayName: 'Pro',
      postLimit: 10,
      commissionCapPct: 5,
      priceNPR: 999,
      features: ['10 active posts', 'Featured listing', 'Priority search placement', '5% commission cap', 'Email support'],
    },
    {
      id: 'BUSINESS',
      displayName: 'Business',
      postLimit: 50,
      commissionCapPct: 3,
      priceNPR: 2999,
      features: ['50 active posts', 'Top placement always', 'Dedicated account manager', '3% commission cap', 'Full analytics dashboard', 'API access'],
    },
  ];

  for (const plan of plans) {
    try {
      await (prisma as any).planConfig.upsert({
        where: { id: plan.id },
        update: { ...plan },
        create: { ...plan, isActive: true },
      });
      console.log(`✅ PlanConfig [${plan.id}] seeded`);
    } catch (e: any) {
      console.warn(`PlanConfig [${plan.id}] seed skipped:`, e.message);
    }
  }

  console.log('Done!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
