import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { PrismaClient } from '../../src/generated/prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import 'dotenv/config';

const origin = 'http://localhost:3001';
const database = process.env.DATABASE_URL;
if (
  process.env.AUTH_DEV_MAILBOX !== '1' ||
  process.env.ADMIN_TEST_DEVELOPMENT !== '1' ||
  !database ||
  new URL(database).hostname !==
    'ep-fragrant-boat-bdyl2z2i-pooler.c-8.us-east-2.aws.neon.tech' ||
  new URL(database).pathname !== '/neondb'
)
  throw new Error(
    'Administration tests require explicit verified Neon development and AUTH_DEV_MAILBOX=1.',
  );
const db = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: database }),
});
const marker = `admin-accept-${randomBytes(6).toString('hex')}`;
const password = `Test-${randomBytes(16).toString('hex')}!`;

async function account(
  request: import('@playwright/test').APIRequestContext,
  role: 'READER' | 'ADMIN',
) {
  const email = `${marker}-${role.toLowerCase()}@example.test`;
  const signup = await request.post(`${origin}/api/auth/sign-up/email`, {
    data: { name: marker, email, password },
  });
  expect(signup.ok()).toBeTruthy();
  const lines = (await readFile('.auth-dev-mailbox/messages.jsonl', 'utf8'))
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  const link = lines.findLast(
    (entry: { to: string; url: string }) => entry.to === email,
  )?.url;
  expect(link).toBeTruthy();
  expect((await request.get(link)).ok()).toBeTruthy();
  if (role === 'ADMIN') {
    const promoted = await db.user.updateMany({
      where: { email, emailVerified: true, role: 'READER' },
      data: { role: 'ADMIN' },
    });
    expect(promoted.count).toBe(1);
  }
  return email;
}

test('administration lifecycle and access control', async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(75_000);
  console.log('stage: accounts');
  const readerEmail = await account(request, 'READER');
  const adminEmail = await account(request, 'ADMIN');
  const guest = await browser.newPage();
  await guest.goto(`${origin}/administration/categories`);
  await expect(guest).toHaveURL(/connexion/);
  await guest.close();
  const reader = await browser.newContext();
  await reader.request.post(`${origin}/api/auth/sign-in/email`, {
    data: { email: readerEmail, password },
  });
  // Browser context must authenticate using its own cookie jar.
  const readerPage = await reader.newPage();
  await readerPage.goto(`${origin}/administration/categories`);
  await expect(readerPage).not.toHaveURL(/administration\/categories/);
  await reader.close();
  await page.goto(`${origin}/connexion`);
  const login = await page.request.post(`${origin}/api/auth/sign-in/email`, {
    data: { email: adminEmail, password },
  });
  expect(login.ok()).toBeTruthy();
  console.log('stage: admin categories');
  await page.goto(`${origin}/administration/categories`);
  await expect(page.getByRole('heading', { name: 'Catégories' })).toBeVisible();

  console.log('stage: references');
  for (const [path, kind] of [
    ['categories', 'catégorie'],
    ['editeurs', 'maison d’édition'],
  ] as const) {
    console.log(`stage: ${path} navigation`);
    await page.goto(`${origin}/administration/${path}`);
    console.log(`stage: ${path} create open`);
    await page
      .getByRole('button', { name: new RegExp(`Ajouter une ${kind}`) })
      .click({ timeout: 10000 });
    await page.getByRole('textbox', { name: 'Nom' }).fill(`${marker}-${path}`);
    if (path === 'editeurs')
      await page
        .getByRole('textbox', { name: 'Description' })
        .fill('Description conservée');
    console.log(`stage: ${path} submit`);
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await page.goto(`${origin}/administration/${path}?q=${marker}`);
    const row = page.getByRole('row').filter({ hasText: `${marker}-${path}` });
    await expect(row).toBeVisible();
    await row.getByRole('button', { name: 'Modifier' }).click();
    await page
      .getByRole('textbox', { name: 'Nom' })
      .fill(`${marker}-${path}-modifié`);
    await page.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  }
  const category = await db.category.findFirstOrThrow({
    where: { slug: `${marker}-categories` },
  });
  const publisher = await db.publisher.findFirstOrThrow({
    where: { slug: `${marker}-editeurs` },
  });
  expect(publisher.description).toBe('Description conservée');
  // A failed uniqueness check keeps all publisher fields available for correction.
  await page.goto(`${origin}/administration/editeurs`);
  await page
    .getByRole('button', { name: 'Ajouter une maison d’édition' })
    .click();
  await page.getByRole('textbox', { name: 'Nom' }).fill(`${marker}-duplicate`);
  await page.getByRole('textbox', { name: 'Slug' }).fill(publisher.slug);
  await page
    .getByRole('textbox', { name: 'Description' })
    .fill('Texte à conserver');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(
    page
      .getByRole('dialog')
      .getByText(/slug est déjà utilisé/)
      .first(),
  ).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Description' })).toHaveValue(
    'Texte à conserver',
  );
  await expect(page.getByRole('textbox', { name: 'Nom' })).toHaveValue(
    `${marker}-duplicate`,
  );
  await page.getByRole('button', { name: 'Close' }).click();
  try {
    await page.goto(`${origin}/administration/publications/nouveau`);
    await page
      .getByRole('textbox', { name: 'Titre', exact: true })
      .fill(`${marker} publication`);
    await page
      .getByRole('textbox', { name: 'Description' })
      .fill('Description de test');
    await page.getByLabel('Maison d’édition').selectOption(publisher.id);
    await page.getByRole('combobox', { name: 'Catégories' }).click();
    await page
      .locator('[cmdk-item]')
      .filter({ hasText: `${marker}-categories` })
      .click();
    await page.keyboard.press('Escape');
    await page.getByLabel('Prix (DZD)').fill('12.50');
    await page.getByLabel('Accès').selectOption('FREE');
    await page.getByLabel('Accès').selectOption('PAID');
    await expect(page.getByLabel('Prix (DZD)')).toHaveValue('12.50');
    await page.getByLabel('Accès').selectOption('FREE');
    await expect(page.getByLabel('Prix (DZD)')).toHaveValue('0');
    await page
      .getByRole('button', { name: 'Enregistrer le brouillon' })
      .click();
    await expect(page).toHaveURL(
      /administration\/publications\/(?!nouveau)([^/]+)$/,
      { timeout: 15000 },
    );
    const publication = await db.publication.findFirstOrThrow({
      where: { slug: `${marker}-publication` },
    });
    expect(publication.priceMinor).toBeNull();
    // The selected category is keyboard accessible at a narrow viewport.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('combobox', { name: 'Catégories' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByPlaceholder(/Rechercher catégories/)).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByPlaceholder(/Rechercher catégories/)).toBeHidden();
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.getByRole('textbox', { name: 'Sous-titre' }).fill('Modifié');
    await page
      .getByRole('button', { name: 'Enregistrer les modifications' })
      .click();
    await expect
      .poll(
        async () =>
          (await db.publication.findUnique({ where: { id: publication.id } }))
            ?.subtitle,
      )
      .toBe('Modifié');
    await page.goto(
      `${origin}/administration/publications/${publication.id}/apercu`,
    );
    await expect(page.getByText(`${marker} publication`)).toBeVisible();
    await page.goto(`${origin}/administration/categories?q=${marker}`);
    await page
      .getByRole('row')
      .filter({ hasText: `${marker}-categories` })
      .getByRole('button', { name: 'Supprimer' })
      .click();
    await page
      .getByRole('button', { name: 'Confirmer la suppression' })
      .click();
    await expect(page.getByRole('alertdialog')).toBeVisible();
    await expect(
      page.getByRole('alertdialog').getByText(/Suppression impossible/),
    ).toBeVisible();
    await page.keyboard.press('Escape');
    await page.goto(`${origin}/administration/editeurs?q=${marker}`);
    await page
      .getByRole('row')
      .filter({ hasText: `${marker}-editeurs` })
      .getByRole('button', { name: 'Supprimer' })
      .click();
    await page
      .getByRole('button', { name: 'Confirmer la suppression' })
      .click();
    await expect(
      page.getByRole('alertdialog').getByText(/Suppression impossible/),
    ).toBeVisible();
    const audit = await db.auditLog.findMany({
      where: { entityId: { in: [category.id, publisher.id, publication.id] } },
    });
    expect(audit.filter((entry) => entry.entityId === category.id).length).toBe(
      2,
    );
    expect(
      audit.filter((entry) => entry.entityId === publisher.id).length,
    ).toBe(2);
    expect(
      audit
        .filter((entry) => entry.entityId === publication.id)
        .map((entry) => entry.action)
        .sort(),
    ).toEqual(['PUBLICATION_CREATED', 'PUBLICATION_UPDATED']);
    // Delete only records created by this run after detaching the test publication.
    await db.$transaction(async (tx) => {
      await tx.publicationCategory.deleteMany({
        where: { publicationId: publication.id },
      });
      await tx.publicationAuthor.deleteMany({
        where: { publicationId: publication.id },
      });
      await tx.publication.delete({ where: { id: publication.id } });
    });
    for (const [path, name] of [
      ['categories', `${marker}-categories`],
      ['editeurs', `${marker}-editeurs`],
    ] as const) {
      await page.goto(`${origin}/administration/${path}?q=${marker}`);
      await page
        .getByRole('row')
        .filter({ hasText: name })
        .getByRole('button', { name: 'Supprimer' })
        .click();
      await page
        .getByRole('button', { name: 'Confirmer la suppression' })
        .click();
      await expect(page.getByRole('alertdialog')).toBeHidden();
    }
    expect(
      await db.category.findUnique({ where: { id: category.id } }),
    ).toBeNull();
    expect(
      await db.publisher.findUnique({ where: { id: publisher.id } }),
    ).toBeNull();
  } finally {
    await db.user.updateMany({
      where: { email: adminEmail, role: 'ADMIN' },
      data: { role: 'READER' },
    });
    await db.$disconnect();
  }
});
