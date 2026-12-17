import assert from 'node:assert/strict';
import { test } from 'node:test';
import { priceToMinor, isTrustedCover } from '../src/server/publication-input';
test('DZD conversion uses integer minor units', () => {
  assert.equal(priceToMinor('12.34'), 1234);
  assert.equal(priceToMinor('0,01'), 1);
  assert.equal(priceToMinor('12.345'), null);
  assert.equal(priceToMinor('-1'), null);
});
test('cover references exclude unsafe sources', () => {
  assert.equal(isTrustedCover('/images/cover.webp'), true);
  assert.equal(isTrustedCover('/demo-covers/les-rues-d-alger.svg'), true);
  assert.equal(isTrustedCover('javascript:alert(1)'), false);
  assert.equal(isTrustedCover('https://evil.example/a.png'), false);
  assert.equal(isTrustedCover('//evil.example/a.png'), false);
});
