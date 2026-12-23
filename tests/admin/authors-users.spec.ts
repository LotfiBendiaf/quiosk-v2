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
  throw new Error('Tests 4.5 réservés à Neon development vérifié.');
const db = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: database }),
});
const marker = `phase45-${randomBytes(7).toString('hex')}`;
const password = `Test-${randomBytes(16).toString('hex')}!`;
async function account(
  request: import('@playwright/test').APIRequestContext,
  name: string,
) {
  const email = `${marker}-${name}@example.test`;
  const signup = await request.post(`${origin}/api/auth/sign-up/email`, {
    data: { name, email, password, role: 'ADMIN' },
  });
  expect(signup.ok()).toBeTruthy();
  const user = await db.user.findUniqueOrThrow({
    where: { email },
    select: { id: true, role: true, accountStatus: true },
  });
  expect(user.role).toBe('READER');
  expect(user.accountStatus).toBe('ACTIVE');
  const lines = (await readFile('.auth-dev-mailbox/messages.jsonl', 'utf8'))
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  const link = lines.findLast(
    (entry: { to: string; url: string }) => entry.to === email,
  )?.url;
  expect(link).toBeTruthy();
  expect((await request.get(link)).ok()).toBeTruthy();
  return { email, id: user.id };
}
test('candidature auteur, approbation, suspension et audit', async ({
  page,
  browser,
  request,
}) => {
  test.setTimeout(120_000);
  const reader = await account(request, 'lecteur');
  const admin = await account(request, 'administrateur');
  try {
    expect(
      (
        await db.user.updateMany({
          where: { id: admin.id, role: 'READER', emailVerified: true },
          data: { role: 'ADMIN' },
        })
      ).count,
    ).toBe(1);
    const guest = await browser.newPage();
    await guest.goto(`${origin}/administration/utilisateurs`);
    await expect(guest).toHaveURL(/connexion/);
    await guest.close();
    const readerContext = await browser.newContext();
    const readerLogin = await readerContext.request.post(
      `${origin}/api/auth/sign-in/email`,
      { data: { email: reader.email, password } },
    );
    expect(readerLogin.ok()).toBeTruthy();
    const readerPage = await readerContext.newPage();
    await readerPage.goto(`${origin}/administration/auteurs`);
    await expect(readerPage).not.toHaveURL(/administration\/auteurs/);
    await readerPage.goto(`${origin}/compte/devenir-auteur`);
    await readerPage.getByLabel('Nom public d’auteur').fill(`${marker} auteur`);
    await readerPage
      .getByLabel('Biographie')
      .fill(
        'Biographie de candidature suffisamment longue pour la validation.',
      );
    await readerPage
      .getByRole('button', { name: 'Envoyer la candidature' })
      .click();
    await expect(readerPage.getByText(/en attente d’examen/)).toBeVisible();
    const profile = await db.authorProfile.findUniqueOrThrow({
      where: { userId: reader.id },
    });
    expect(profile.approvalStatus).toBe('PENDING');
    await readerPage.goto(`${origin}/compte/devenir-auteur`);
    await expect(readerPage.getByText(/en attente d’examen/)).toBeVisible();
    await page.goto(`${origin}/connexion`);
    expect(
      (
        await page.request.post(`${origin}/api/auth/sign-in/email`, {
          data: { email: admin.email, password },
        })
      ).ok(),
    ).toBeTruthy();
    await page.goto(`${origin}/administration/auteurs/${profile.id}`);
    await page.getByRole('button', { name: 'Approuver' }).first().click();
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Approuver' })
      .click();
    await expect(page.getByText('Statut : Approuvé')).toBeVisible();
    const approved = await db.user.findUniqueOrThrow({
      where: { id: reader.id },
    });
    expect(approved.role).toBe('AUTHOR');
    expect(
      await db.auditLog.count({
        where: {
          entityType: 'AuthorProfile',
          entityId: profile.id,
          action: 'AUTHOR_APPROVED',
        },
      }),
    ).toBe(1);
    await readerPage.goto(`${origin}/administration/utilisateurs`);
    await expect(readerPage).not.toHaveURL(/administration\/utilisateurs/);
    await page.goto(`${origin}/administration/utilisateurs/${reader.id}`);
    await page
      .getByRole('button', { name: 'Suspendre le compte' })
      .first()
      .click();
    await page
      .getByRole('alertdialog')
      .getByLabel('Motif (obligatoire)')
      .fill('Suspension de contrôle développement');
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Suspendre le compte' })
      .click();
    await expect(page.getByText('Suspendu', { exact: true })).toBeVisible();
    await readerPage.goto(`${origin}/compte`);
    await expect(readerPage).toHaveURL(/connexion/);
    expect(
      (await db.user.findUniqueOrThrow({ where: { id: reader.id } })).role,
    ).toBe('READER');
    await page
      .getByRole('button', { name: 'Restaurer le compte' })
      .first()
      .click();
    await page
      .getByRole('alertdialog')
      .getByLabel('Motif (obligatoire)')
      .fill('Restauration de contrôle développement');
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Restaurer le compte' })
      .click();
    await expect(page.getByText('Actif', { exact: true })).toBeVisible();
    expect(
      await db.auditLog.count({
        where: {
          entityType: 'User',
          entityId: reader.id,
          action: { in: ['ACCOUNT_SUSPENDED', 'ACCOUNT_RESTORED'] },
        },
      }),
    ).toBe(2);
    const rejected = await account(request, 'refuse');
    const rejectedContext = await browser.newContext();
    expect(
      (
        await rejectedContext.request.post(`${origin}/api/auth/sign-in/email`, {
          data: { email: rejected.email, password },
        })
      ).ok(),
    ).toBeTruthy();
    const rejectedPage = await rejectedContext.newPage();
    await rejectedPage.goto(`${origin}/compte/devenir-auteur`);
    await rejectedPage
      .getByLabel('Nom public d’auteur')
      .fill(`${marker} refusé`);
    await rejectedPage
      .getByLabel('Biographie')
      .fill('Biographie initiale suffisamment détaillée pour la candidature.');
    await rejectedPage
      .getByRole('button', { name: 'Envoyer la candidature' })
      .click();
    await expect(rejectedPage.getByText(/en attente d’examen/)).toBeVisible();
    const rejectedProfile = await db.authorProfile.findUniqueOrThrow({
      where: { userId: rejected.id },
    });
    await page.goto(`${origin}/administration/auteurs/${rejectedProfile.id}`);
    await page.getByRole('button', { name: 'Refuser' }).first().click();
    await page
      .getByRole('alertdialog')
      .getByLabel('Motif (obligatoire)')
      .fill('Biographie à compléter avant validation');
    await page
      .getByRole('alertdialog')
      .getByRole('button', { name: 'Refuser' })
      .click();
    await expect(page.getByText('Statut : Refusé')).toBeVisible();
    expect(
      (await db.user.findUniqueOrThrow({ where: { id: rejected.id } })).role,
    ).toBe('READER');
    await rejectedPage.goto(`${origin}/compte/devenir-auteur`);
    await rejectedPage
      .getByLabel('Biographie')
      .fill(
        'Biographie corrigée avec suffisamment de détails pour une nouvelle décision.',
      );
    await rejectedPage
      .getByRole('button', { name: 'Envoyer la candidature' })
      .click();
    await expect(rejectedPage.getByText(/en attente d’examen/)).toBeVisible();
    expect(
      await db.authorProfile.count({ where: { userId: rejected.id } }),
    ).toBe(1);
    await rejectedContext.close();
    await readerContext.close();
  } finally {
    await db.user.updateMany({
      where: { id: admin.id, role: 'ADMIN' },
      data: { role: 'READER' },
    });
    await db.session.deleteMany({ where: { userId: admin.id } });
  }
});
