import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { publications } from '../src/data/catalog';
if (
  process.env.NODE_ENV === 'production' ||
  process.env.ALLOW_DEMO_SEED !== 'true'
)
  throw new Error(
    'Le seed de démonstration exige ALLOW_DEMO_SEED=true hors production.',
  );
if (!process.env.DIRECT_URL) throw new Error('DIRECT_URL requis pour le seed.');
const db = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DIRECT_URL }),
});
async function main() {
  try {
    for (const item of publications) {
      const category = await db.category.upsert({
        where: { slug: item.category.id },
        update: { name: item.category.name },
        create: { slug: item.category.id, name: item.category.name },
      });
      const publisher = item.publisher
        ? await db.publisher.upsert({
            where: { slug: item.publisher.id },
            update: { name: item.publisher.name },
            create: { slug: item.publisher.id, name: item.publisher.name },
          })
        : null;
      await db.publication.upsert({
        where: { slug: item.slug },
        update: {
          title: item.title,
          description: item.description,
          coverImage: item.image,
          attribution: item.author?.name,
          publisherId: publisher?.id,
          categories: { deleteMany: {}, create: [{ categoryId: category.id }] },
        },
        create: {
          id: item.id,
          slug: item.slug,
          title: item.title,
          description: item.description,
          coverImage: item.image,
          attribution: item.author?.name,
          publisherId: publisher?.id,
          language: item.language,
          type:
            item.type === 'livre'
              ? 'BOOK'
              : item.type === 'magazine'
                ? 'MAGAZINE'
                : 'PRESS',
          status: 'PUBLISHED',
          accessClass: item.priceMinor ? 'PAID' : 'FREE',
          priceMinor: item.priceMinor,
          currency: item.currency,
          categories: { create: [{ categoryId: category.id }] },
        },
      });
    }
    console.log('Catalogue de démonstration synchronisé.');
  } finally {
    await db.$disconnect();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
