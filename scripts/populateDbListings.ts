import { PrismaClient } from '@prisma/client';
import { MOCK_LISTINGS } from '../src/data/mockListings';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Step 1: Wiping old listings from database ---');
  try {
    const deletedDeals = await prisma.deal.deleteMany({});
    console.log(`Cleared ${deletedDeals.count} old deals.`);
  } catch (err) {
    console.warn('Deals clean warning:', err);
  }

  const deletedPosts = await prisma.post.deleteMany({});
  console.log(`Cleared ${deletedPosts.count} old posts from database.`);

  console.log('\n--- Step 2: Seeding fresh listings, thoughts & jobs into DB ---');

  let roomsCount = 0;
  let jobsCount = 0;
  let thoughtsCount = 0;

  for (const item of MOCK_LISTINGS) {
    // 1. Ensure user exists
    const phone = item.posterPhone || `+97798000000${item.id.padStart(2, '0')}`;
    let poster = await prisma.user.findUnique({
      where: { phone },
    });

    if (!poster) {
      poster = await prisma.user.create({
        data: {
          phone,
          name: item.posterName || 'Verified Poster',
          role: item.posterRole === 'Student Poster' ? 'STUDENT' : 'USER',
          isPhoneVerified: item.isPhoneVerified ?? true,
          isStudentVerified: item.isStudentVerified ?? false,
          rating: item.posterRating || 4.9,
          dealsCompleted: item.dealsCompleted || 5,
        },
      });
    }

    // Determine type
    const postType = item.type === 'job' 
      ? 'JOB' 
      : item.type === 'thought' 
        ? 'THOUGHT' 
        : 'ROOM';

    if (postType === 'ROOM') roomsCount++;
    if (postType === 'JOB') jobsCount++;
    if (postType === 'THOUGHT') thoughtsCount++;

    const commissionPercent = item.commissionPercent || 0;
    const price = item.price || 0;
    const commissionAmount = item.commissionAmount || Math.round((price * commissionPercent) / 100);

    await prisma.post.create({
      data: {
        id: `post_${item.id}`,
        type: postType as any,
        category: item.category || 'General',
        title: item.title,
        description: item.remarks || item.title,
        price,
        pricePeriod: item.pricePeriod || 'month',
        deposit: item.deposit ? Number(item.deposit) : null,
        commissionPercent,
        commissionAmount,
        status: 'ACTIVE',
        availableFrom: new Date(),
        expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
        country: item.country || 'Nepal',
        district: item.city || 'Kathmandu',
        municipality: item.city || 'Kathmandu',
        area: item.area || 'Kathmandu',
        landmark: item.landmark || null,
        images: item.images && item.images.length > 0 ? item.images : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&auto=format&fit=crop&q=80'],
        facilities: item.facilities || [],
        whoCanRent: item.whoCanRent || null,
        floor: (item as any).floor ? Number((item as any).floor) : null,
        jobType: item.jobType || null,
        vacancies: item.vacancies ? Number(item.vacancies) : 1,
        workingHours: item.workingHours || null,
        likesCount: item.likesCount || 0,
        savesCount: item.savesCount || 0,
        posterId: poster.id,
      },
    });
  }

  console.log(`\n✅ Database successfully seeded!`);
  console.log(`- Rooms & Flats: ${roomsCount}`);
  console.log(`- Jobs: ${jobsCount}`);
  console.log(`- Thoughts: ${thoughtsCount}`);
  console.log(`Total: ${roomsCount + jobsCount + thoughtsCount} listings live in PostgreSQL.`);
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
