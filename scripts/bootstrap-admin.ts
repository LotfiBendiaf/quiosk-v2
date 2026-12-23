import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';

const email = process.argv[2]?.trim().toLowerCase();
const confirmation = process.argv[3];
if (
  !email ||
  confirmation !== `PROMOTE:${email}` ||
  !process.env.DATABASE_URL
) {
  console.error(
    'Usage: pnpm admin:bootstrap <verified-email> PROMOTE:<verified-email>',
  );
  process.exit(1);
}

const db = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }),
});
try {
  const result = await db.user.updateMany({
    where: {
      email,
      emailVerified: true,
      role: 'READER',
      accountStatus: 'ACTIVE',
    },
    data: { role: 'ADMIN' },
  });
  if (result.count !== 1)
    throw new Error('No matching verified READER account; no role changed.');
  console.log('Verified account promoted to ADMIN.');
} finally {
  await db.$disconnect();
}
