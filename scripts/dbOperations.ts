import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Connecting to database...');
  const postCount = await prisma.post.count();
  const userCount = await prisma.user.count();
  console.log(`Current DB state: ${postCount} posts, ${userCount} users`);
}

main()
  .catch((e) => {
    console.error('Error connecting to DB:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
