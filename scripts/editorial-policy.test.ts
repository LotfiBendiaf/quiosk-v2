import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import {
  allowedTransitions,
  canTransition,
} from '../src/server/editorial-policy';
test('publication requires review before publishing', () => {
  assert.equal(canTransition('DRAFT', 'PUBLISHED'), false);
  assert.equal(canTransition('DRAFT', 'IN_REVIEW'), true);
  assert.equal(canTransition('IN_REVIEW', 'PUBLISHED'), true);
});
test('published titles can only be archived', () => {
  assert.deepEqual(allowedTransitions.PUBLISHED, ['ARCHIVED']);
  assert.equal(canTransition('ARCHIVED', 'DRAFT'), true);
});
