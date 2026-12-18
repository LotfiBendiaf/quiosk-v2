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
  let issueId: string | undefined;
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
    issueId = issue.id;
    expect(issue.priceMinor).toBe(1250);
    expect(issue.status).toBe('DRAFT');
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
      await expect(page.getByText('Statut mis à jour.')).toBeVisible();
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
      ].sort(),
    );
    await page.goto(`${origin}/administration/editions/${issue.id}/apercu`);
    await expect(page.getByText('Aperçu privé')).toBeVisible();
  } finally {
    if (issueId) await db.publicationIssue.delete({ where: { id: issueId } });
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
