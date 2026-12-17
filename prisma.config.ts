import 'dotenv/config';
import { defineConfig } from 'prisma/config';
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: {
    url:
      process.env.DIRECT_URL ||
      (() => {
        throw new Error('DIRECT_URL requis pour les migrations Prisma.');
      })(),
  },
});
