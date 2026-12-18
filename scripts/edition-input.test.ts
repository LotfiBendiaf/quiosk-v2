import test from 'node:test';
import assert from 'node:assert/strict';
import { editionSchema } from '../src/server/edition-input';
const base = {
  publicationId: 'parent',
  issueNumber: '42',
  editionLabel: 'Édition du jour',
  slug: 'edition-du-jour',
  editionDate: '2026-12-18',
  description: 'Présentation',
  coverImage: '',
  accessClass: 'FREE' as const,
  priceDzd: '0',
  currency: 'DZD' as const,
};
test('édition gratuite sans prix payable', () => {
  assert.equal(editionSchema.safeParse(base).success, true);
  assert.equal(
    editionSchema.safeParse({ ...base, priceDzd: '10' }).success,
    false,
  );
});
test('édition payante avec prix positif valide', () => {
  assert.equal(
    editionSchema.safeParse({ ...base, accessClass: 'PAID', priceDzd: '19,50' })
      .success,
    true,
  );
  assert.equal(
    editionSchema.safeParse({ ...base, accessClass: 'PAID', priceDzd: '0' })
      .success,
    false,
  );
});
