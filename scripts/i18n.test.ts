import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { AccessClass, AccountStatus, ApprovalStatus, OrderStatus, PassPlan, PublicationStatus, PublicationType, Role } from '../src/generated/prisma/client';
import { fr, auditActionLabel } from '../src/lib/i18n/fr';
for (const [name, values, labels] of [
  ['publicationStatus', PublicationStatus, fr.publicationStatus], ['publicationType', PublicationType, fr.publicationType],
  ['role', Role, fr.role], ['accountStatus', AccountStatus, fr.accountStatus],
  ['approvalStatus', ApprovalStatus, fr.approvalStatus], ['orderStatus', OrderStatus, fr.orderStatus],
  ['accessClass', AccessClass, fr.accessClass], ['passPlan', PassPlan, fr.passPlan],
] as const) test(`libellés français exhaustifs : ${name}`, () => {
  assert.deepEqual(Object.keys(labels).sort(), Object.values(values).sort());
  for (const label of Object.values(labels)) assert.ok(label.length > 0);
});
test('actions inconnues sans fuite du code technique', () => assert.equal(auditActionLabel('UNKNOWN_CODE', 'User'), 'Action administrative'));
