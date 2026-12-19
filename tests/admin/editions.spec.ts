import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import 'dotenv/config';
const origin = 'http://localhost:3001';
const url = process.env.DATABASE_URL;
if (
  process.env.AUTH_DEV_MAILBOX !== '1' ||
  process.env.ADMIN_TEST_DEVELOPMENT !== '1' ||
  !url ||
  new URL(url).hostname !==
    'ep-fragrant-boat-bdyl2z2i-pooler.c-8.us-east-2.aws.neon.tech' ||
  new URL(url).pathname !== '/neondb'
)
  throw new Error('Cible Neon de développement requise.');
const db = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: url }),
});
const mark = `edition-accept-${randomBytes(6).toString('hex')}`;
const password = `Test-${randomBytes(16).toString('hex')}!`;
test('gestion et visibilité des numéros', async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(120_000);
  const email = `${mark}@example.test`;
  const signup = await request.post(`${origin}/api/auth/sign-up/email`, {
    data: { name: mark, email, password },
  });
  expect(signup.ok()).toBeTruthy();
  const lines = (await readFile('.auth-dev-mailbox/messages.jsonl', 'utf8'))
    .trim()
    .split('\n')
    .map((x) => JSON.parse(x));
  const link = lines.findLast(
    (x: { to: string; url: string }) => x.to === email,
  )?.url;
  expect(link).toBeTruthy();
  await request.get(link);
  await db.user.updateMany({
    where: { email, emailVerified: true },
    data: { role: 'ADMIN' },
  });
  const magazine = await db.publication.create({
    data: {
      slug: `${mark}-magazine`,
      title: `${mark} magazine`,
      description: 'Description vérifiée',
      type: 'MAGAZINE',
      status: 'PUBLISHED',
      accessClass: 'FREE',
      coverImage: '/demo-covers/journal-du-jour.svg',
      attribution: 'Équipe éditoriale',
      publishedAt: new Date(),
    },
  });
  const book = await db.publication.create({
    data: {
      slug: `${mark}-book`,
      title: `${mark} livre`,
      description: 'Livre témoin',
      type: 'BOOK',
      status: 'PUBLISHED',
      accessClass: 'FREE',
      coverImage: '/demo-covers/journal-du-jour.svg',
    },
  });
  try {
    const guest = await browser.newPage();
    await guest.goto(`${origin}/administration/editions`);
    await expect(guest).toHaveURL(/connexion/);
    await guest.close();
    const reader = await browser.newPage();
    await reader.goto(`${origin}/administration/editions/nouveau`);
    await expect(reader).toHaveURL(/connexion/);
    await reader.close();
    expect(
      (
        await page.request.post(`${origin}/api/auth/sign-in/email`, {
          data: { email, password },
        })
      ).ok(),
    ).toBeTruthy();
    await page.goto(`${origin}/administration/editions/nouveau`);
    await expect(page.locator('#publicationId option')).not.toContainText([
      `${mark} livre`,
    ]);
    await page.locator('#publicationId').selectOption(magazine.id);
    await page.locator('#issueNumber').fill('42');
    await page.locator('#editionLabel').fill('Édition 42');
    await page.locator('#slug').fill(`${mark}-42`);
    await page.locator('#editionDate').fill('2026-12-18');
    await page.locator('#description').fill('Présentation du numéro');
    await page.locator('#accessClass').selectOption('PAID');
    await page.locator('#priceDzd').fill('12,50');
    await page.getByRole('button', { name: 'Enregistrer le numéro' }).click();
    await expect(page.getByText('Brouillon créé.')).toBeVisible();
    const issue = await db.publicationIssue.findFirstOrThrow({
      where: { publicationId: magazine.id, slug: `${mark}-42` },
    });
    const readerSession = await browser.newPage();
    await readerSession.request.post(`${origin}/api/auth/sign-in/email`, {
      data: { email, password },
    });
    await db.user.update({ where: { email }, data: { role: 'READER' } });
    for (const path of [
      '/administration/editions',
      `/administration/editions/${issue.id}/apercu`,
    ]) {
      await readerSession.goto(`${origin}${path}`);
      await expect(readerSession).toHaveURL(/connexion|interdit|salon/);
    }
    await readerSession.close();
    await db.user.update({ where: { email }, data: { role: 'ADMIN' } });
    expect(issue.priceMinor).toBe(1250);
    expect(issue.status).toBe('DRAFT');
    await page.goto(`${origin}/administration/editions/nouveau`);
    await page.locator('#publicationId').selectOption(magazine.id);
    await page.locator('#issueNumber').fill('42');
    await page.locator('#editionLabel').fill('Doublon');
    await page.locator('#slug').fill(`${mark}-different`);
    await page.locator('#editionDate').fill('2026-12-18');
    await page.locator('#description').fill('Description');
    await page.getByRole('button', { name: 'Enregistrer le numéro' }).click();
    await expect(
      page
        .locator('p[role=alert]')
        .filter({ hasText: 'Ce numéro existe déjà.' }),
    ).toBeVisible();
    await page.locator('#publicationId').selectOption(magazine.id);
    await page.locator('#issueNumber').fill('43');
    await page.locator('#slug').fill(`${mark}-42`);
    await page.getByRole('button', { name: 'Enregistrer le numéro' }).click();
    await expect(
      page.locator('p[role=alert]').filter({ hasText: 'Ce slug existe déjà.' }),
    ).toBeVisible();
    const press = await db.publication.create({
      data: {
        slug: `${mark}-press`,
        title: `${mark} presse`,
        description: 'Presse',
        type: 'PRESS',
        status: 'PUBLISHED',
        accessClass: 'FREE',
        coverImage: '/demo-covers/journal-du-jour.svg',
      },
    });
    try {
      await page.goto(`${origin}/administration/editions/nouveau`);
      await page.locator('#publicationId').selectOption(press.id);
      await page.locator('#slug').fill(`${mark}-press-43`);
      await page.locator('#accessClass').selectOption('PAID');
      await page.locator('#priceDzd').fill('10');
      await page.getByRole('button', { name: 'Enregistrer le numéro' }).click();
      await expect(page.getByRole('alert').first()).toBeVisible();
      expect(
        await db.publicationIssue.count({ where: { publicationId: press.id } }),
      ).toBe(0);
    } finally {
      await db.publication.delete({ where: { id: press.id } });
    }
    for (const [priceMinor, currency] of [
      [null, 'DZD'],
      [100, null],
      [null, null],
    ] as const) {
      await expect(
        db.publicationIssue.create({
          data: {
            publicationId: magazine.id,
            issueNumber: `${mark}-${priceMinor}-${currency}`,
            slug: `${mark}-${priceMinor}-${currency}`.toLowerCase(),
            editionDate: new Date(),
            accessClass: 'PAID',
            priceMinor,
            currency,
          },
        }),
      ).rejects.toThrow();
    }
    const draftResponse = await page.goto(
      `${origin}/publications/${magazine.slug}/editions/${issue.slug}`,
    );
    expect(draftResponse?.ok()).toBeTruthy();
    await expect(
      page.getByRole('heading', { name: 'Page introuvable.' }),
    ).toBeVisible();
    await page.goto(`${origin}/administration/editions/${issue.id}`);
    await page.locator('#accessClass').selectOption('FREE');
    await expect(page.locator('#priceDzd')).toHaveValue('0');
    await page.getByRole('button', { name: 'Enregistrer le numéro' }).click();
    await expect
      .poll(
        async () =>
          (await db.publicationIssue.findUnique({ where: { id: issue.id } }))
            ?.priceMinor,
      )
      .toBeNull();
    for (const next of ['IN_REVIEW', 'PUBLISHED'] as const) {
      await page.goto(`${origin}/administration/editions/${issue.id}`);
      await page.getByLabel('Nouveau statut').selectOption(next);
      await page.getByRole('button', { name: 'Changer le statut' }).click();
      await expect
        .poll(
          async () =>
            (await db.publicationIssue.findUnique({ where: { id: issue.id } }))
              ?.status,
        )
        .toBe(next);
    }
    await page.goto(
      `${origin}/publications/${magazine.slug}/editions/${issue.slug}`,
    );
    await expect(
      page.getByRole('heading', { name: 'Édition 42' }),
    ).toBeVisible();
    const future = await db.publicationIssue.create({
      data: {
        publicationId: magazine.id,
        issueNumber: 'future',
        slug: `${mark}-future`,
        editionLabel: 'Numéro futur',
        description: 'À paraître',
        editionDate: new Date('2099-01-01T12:00:00Z'),
        status: 'PUBLISHED',
        accessClass: 'FREE',
      },
    });
    await page.goto(`${origin}/publications/${magazine.slug}`);
    await expect(page.getByText('Numéro futur')).toHaveCount(0);
    await page.goto(
      `${origin}/publications/${magazine.slug}/editions/${future.slug}`,
    );
    await expect(
      page.getByRole('heading', { name: 'Page introuvable.' }),
    ).toBeVisible();
    await page.goto(`${origin}/comptoir?type=magazine&tri=prix&q=${mark}`);
    await expect(page.getByText(`${mark} magazine`)).toBeVisible();
    const second = await db.publication.create({
      data: {
        slug: `${mark}-second`,
        title: `${mark} second`,
        description: 'Magazine témoin',
        type: 'MAGAZINE',
        status: 'PUBLISHED',
        accessClass: 'FREE',
        coverImage: '/demo-covers/journal-du-jour.svg',
        priceMinor: 1,
      },
    });
    const category = await db.category.create({
      data: { slug: `${mark}-category`, name: `${mark} catégorie` },
    });
    try {
      await db.publicationCategory.create({
        data: { publicationId: magazine.id, categoryId: category.id },
      });
      const pressTitle = await db.publication.create({
        data: {
          slug: `${mark}-kiosque`,
          title: `${mark} kiosque`,
          description: 'Presse témoin',
          type: 'PRESS',
          status: 'PUBLISHED',
          accessClass: 'FREE',
          coverImage: '/demo-covers/journal-du-jour.svg',
        },
      });
      try {
        await db.publicationCategory.create({
          data: { publicationId: pressTitle.id, categoryId: category.id },
        });
        await db.publicationIssue.createMany({
          data: [
            {
              publicationId: pressTitle.id,
              issueNumber: 'old',
              slug: `${mark}-old`,
              editionDate: new Date('2024-01-01T12:00:00Z'),
              status: 'PUBLISHED',
              accessClass: 'FREE',
            },
            {
              publicationId: pressTitle.id,
              issueNumber: 'current',
              slug: `${mark}-current`,
              editionDate: new Date('2025-01-01T12:00:00Z'),
              status: 'PUBLISHED',
              accessClass: 'FREE',
            },
            {
              publicationId: pressTitle.id,
              issueNumber: 'future',
              slug: `${mark}-later`,
              editionDate: new Date('2099-01-01T12:00:00Z'),
              status: 'PUBLISHED',
              accessClass: 'FREE',
            },
          ],
        });
        await page.goto(`${origin}/kiosque?categorie=${category.slug}`);
        await expect(
          page.locator(
            `a[href="/publications/${pressTitle.slug}/editions/${mark}-current"]`,
          ),
        ).toBeVisible();
        await expect(
          page.locator(
            `a[href="/publications/${pressTitle.slug}/editions/${mark}-later"]`,
          ),
        ).toHaveCount(0);
      } finally {
        await db.publicationIssue.deleteMany({
          where: { publicationId: pressTitle.id },
        });
        await db.publicationCategory.deleteMany({
          where: { publicationId: pressTitle.id },
        });
        await db.publication.delete({ where: { id: pressTitle.id } });
      }

      await db.publicationIssue.update({
        where: { id: issue.id },
        data: { accessClass: 'PAID', priceMinor: 5000, currency: 'DZD' },
      });
      await db.publicationIssue.create({
        data: {
          publicationId: second.id,
          issueNumber: '1',
          slug: `${mark}-second-1`,
          editionLabel: 'Numéro 1',
          description: 'Numéro témoin',
          editionDate: new Date('2025-01-01T12:00:00Z'),
          status: 'PUBLISHED',
          accessClass: 'PAID',
          priceMinor: 1000,
          currency: 'DZD',
        },
      });
      await page.goto(`${origin}/comptoir?tri=prix&q=${mark}`);
      const cards = page.locator('a[href^="/publications/"]');
      await expect(cards.filter({ hasText: `${mark} second` })).toBeVisible();
      const cardTexts = await cards.allTextContents();
      expect(
        cardTexts.findIndex((x) => x.includes(`${mark} second`)),
      ).toBeLessThan(
        cardTexts.findIndex((x) => x.includes(`${mark} magazine`)),
      );
      await db.publication.update({
        where: { id: second.id },
        data: { priceMinor: 999999 },
      });
      await page.goto(`${origin}/comptoir?tri=prix&q=${mark}`);
      const reordered = await page
        .locator('a[href^="/publications/"]')
        .allTextContents();
      expect(
        reordered.findIndex((x) => x.includes(`${mark} second`)),
      ).toBeLessThan(
        reordered.findIndex((x) => x.includes(`${mark} magazine`)),
      );
    } finally {
      await db.publicationCategory.deleteMany({
        where: { categoryId: category.id },
      });
      await db.publicationIssue.deleteMany({
        where: { publicationId: second.id },
      });
      await db.publication.delete({ where: { id: second.id } });
      await db.category.delete({ where: { id: category.id } });
      await db.publicationIssue.update({
        where: { id: issue.id },
        data: { accessClass: 'FREE', priceMinor: null, currency: null },
      });
    }

    await page.goto(`${origin}/administration/editions/${issue.id}`);
    await page.locator('#editionLabel').fill('');
    await page.getByRole('button', { name: 'Enregistrer le numéro' }).click();
    await expect(
      page
        .locator('p[role=alert]')
        .filter({ hasText: /numéro publié doit conserver/ }),
    ).toBeVisible();
    await db.publication.update({
      where: { id: magazine.id },
      data: { status: 'DRAFT' },
    });
    await page.goto(
      `${origin}/publications/${magazine.slug}/editions/${issue.slug}`,
    );
    await expect(
      page.getByRole('heading', { name: 'Page introuvable.' }),
    ).toBeVisible();
    await db.publication.update({
      where: { id: magazine.id },
      data: { status: 'PUBLISHED' },
    });
    await page.goto(`${origin}/administration/editions/${issue.id}`);
    await page.getByLabel('Nouveau statut').selectOption('ARCHIVED');
    await page.getByRole('button', { name: 'Changer le statut' }).click();
    await expect
      .poll(
        async () =>
          (await db.publicationIssue.findUnique({ where: { id: issue.id } }))
            ?.status,
      )
      .toBe('ARCHIVED');
    await page.goto(
      `${origin}/publications/${magazine.slug}/editions/${issue.slug}`,
    );
    await expect(
      page.getByRole('heading', { name: 'Page introuvable.' }),
    ).toBeVisible();
    await page.goto(`${origin}/administration/editions/${issue.id}`);
    await page.getByLabel('Nouveau statut').selectOption('DRAFT');
    await page.getByRole('button', { name: 'Changer le statut' }).click();
    await expect
      .poll(
        async () =>
          (await db.publicationIssue.findUnique({ where: { id: issue.id } }))
            ?.status,
      )
      .toBe('DRAFT');
    const audit = await db.auditLog.findMany({
      where: { entityType: 'PublicationIssue', entityId: issue.id },
    });
    expect(audit.map((a) => a.action).sort()).toEqual(
      [
        'EDITION_CREATED',
        'EDITION_UPDATED',
        'STATUS_CHANGED',
        'STATUS_CHANGED',
        'STATUS_CHANGED',
        'STATUS_CHANGED',
      ].sort(),
    );
    await page.goto(`${origin}/administration/editions/${issue.id}/apercu`);
    await expect(page.getByText('Aperçu privé')).toBeVisible();
  } finally {
    await db.user.updateMany({
      where: { email, role: 'ADMIN' },
      data: { role: 'READER' },
    });
    await db.publicationIssue.deleteMany({
      where: { publicationId: { in: [magazine.id, book.id] } },
    });
    await db.publication.deleteMany({
      where: { id: { in: [magazine.id, book.id] } },
    });
    await db.user.updateMany({
      where: { email, role: 'ADMIN' },
      data: { role: 'READER' },
    });
    await db.$disconnect();
  }
});
