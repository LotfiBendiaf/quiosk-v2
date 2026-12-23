import { test, expect } from '@playwright/test';

const publication = process.env.UAT_PRESS_ID;
const pressIssue = process.env.UAT_PRESS_ISSUE_ID;
const magazine = process.env.UAT_MAGAZINE_ID;
const issue = process.env.UAT_MAGAZINE_ISSUE_ID;
const paid = process.env.UAT_PAID_ID;

test.beforeEach(() => {
  test.skip(
    !process.env.UAT_BASE_URL ||
      !publication ||
      !pressIssue ||
      !magazine ||
      !issue ||
      !paid,
    'Cible et IDs UAT requis',
  );
});

test('lecture anonyme de presse, magazine et aperçu avec reprise et marque-page', async ({
  page,
}) => {
  for (const path of [
    `/lire/${publication}?issue=${pressIssue}`,
    `/lire/${magazine}?issue=${issue}`,
    `/lire/${paid}?preview=1`,
  ]) {
    await page.goto(path);
    await expect(page.getByText(/Page 1 \/ /)).toBeVisible();
    await expect(page.locator('canvas')).toBeVisible();
    await expect
      .poll(() =>
        page
          .locator('canvas')
          .evaluate(
            (canvas: HTMLCanvasElement) =>
              canvas.width > 0 && canvas.height > 0,
          ),
      )
      .toBe(true);
  }
  await page.goto(`/lire/${publication}?issue=${pressIssue}`);
  await page.getByRole('button', { name: 'Suivante' }).click();
  await page.getByRole('button', { name: 'Marquer cette page' }).click();
  await page.reload();
  await expect(page.getByText(/Page 2 \/ /)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Page 2' })).toBeVisible();
  await page.goto('/salon');
  await expect(page.getByText('Marque-pages locaux :')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Page 2' })).toBeVisible();
});

test('connexion et synchronisation des lectures locales', async ({ page }) => {
  test.skip(
    !process.env.UAT_READER_EMAIL || !process.env.UAT_READER_PASSWORD,
    'Compte UAT requis',
  );
  await page.goto(`/lire/${publication}?issue=${pressIssue}`);
  await expect(page.getByText(/Page 1 \/ /)).toBeVisible();
  await page.getByRole('button', { name: 'Suivante' }).click();
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill(process.env.UAT_READER_EMAIL!);
  await page.locator('input[name="password"]').fill(process.env.UAT_READER_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.goto('/salon');
  await page
    .getByRole('button', { name: 'Synchroniser mes lectures locales' })
    .click();
  await expect(page.getByRole('status')).toContainText('synchronisée');
  await expect(page.getByText(/Page 2 sur/)).toHaveCount(0);
  await page.goto(`/lire/${publication}?issue=${pressIssue}`);
  await expect(page.getByText(/Page 2 \/ /)).toBeVisible();
});

test('le document payant complet reste inaccessible anonymement', async ({
  request,
  page,
}) => {
  await page.goto(`/lire/${paid}`);
  await expect(
    page.getByText('Lecture indisponible ou accès non autorisé.'),
  ).toBeVisible();
  const response = await request.get(`/api/media/document/${paid}`);
  expect(response.status()).toBe(403);
});

test('la simulation est absente hors environnement UAT autorisé', async ({
  page,
}) => {
  test.skip(
    !process.env.PRODUCTION_BASE_URL || !process.env.PRODUCTION_ORDER_ID,
    'Cible de production requise',
  );
  await page.goto(
    `${process.env.PRODUCTION_BASE_URL}/commande/${process.env.PRODUCTION_ORDER_ID}`,
  );
  await expect(
    page.getByRole('button', { name: /Simuler le paiement UAT/ }),
  ).toHaveCount(0);
});

test('paiement simulé sur le déploiement UAT autorisé', async ({ page }) => {
  test.skip(
    !process.env.UAT_READER_EMAIL ||
      !process.env.UAT_READER_PASSWORD ||
      !process.env.UAT_PENDING_ORDER_ID,
    'Compte et commande UAT en attente requis',
  );
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill(process.env.UAT_READER_EMAIL!);
  await page.locator('input[name="password"]').fill(process.env.UAT_READER_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.goto(`/commande/${process.env.UAT_PENDING_ORDER_ID}`);
  await page.getByRole('button', { name: /Simuler le paiement UAT/ }).click();
  await expect(page.getByText('Paiement confirmé')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Paiement confirmé')).toBeVisible();
});

test('un navigateur partagé ne révèle pas la lecture du compte précédent', async ({
  page,
}) => {
  test.skip(
    !process.env.UAT_READER_EMAIL || !process.env.UAT_READER_PASSWORD,
    'Compte UAT requis',
  );
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill(process.env.UAT_READER_EMAIL!);
  await page.locator('input[name="password"]').fill(process.env.UAT_READER_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.goto(`/lire/${publication}?issue=${pressIssue}`);
  await expect(page.getByText(/Page 1 \/ /)).toBeVisible();
  await page.getByRole('button', { name: 'Suivante' }).click();
  await page.context().clearCookies();
  await page.goto('/salon');
  await expect(page.getByText(/Page 2 sur/)).toHaveCount(0);
});
